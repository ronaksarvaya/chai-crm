import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { recordStockMovement } from "@/lib/services/inventory.service";
import { convertUnit } from "@/lib/format";

const receiptSchema = z.object({
  supplierId: z.string().nullable().optional(),
  unlistedSupplier: z.string().max(120).nullable().optional(),
  receiptDate: z.string().datetime().optional(),
  invoiceReference: z.string().max(120).optional(),
  notes: z.string().max(300).optional(),
  confirmImmediately: z.boolean().default(true),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().positive(),
        unit: z.string().min(1).max(15),
        purchasePricePaise: z.number().int().nonnegative(),
      })
    )
    .min(1),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const receipts = await prisma.stockReceipt.findMany({
      where: { vendorId: ctx.vendor.id },
      include: {
        supplier: { select: { id: true, name: true } },
        items: { include: { product: { select: { id: true, name: true, unit: true } } } },
      },
      orderBy: { receiptDate: "desc" },
      take: 100,
    });
    return NextResponse.json({ receipts });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = receiptSchema.parse(body);

    const productIds = input.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { vendorId: ctx.vendor.id, id: { in: productIds } },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    let totalCostPaise = 0;
    const preparedItems = input.items.map((item) => {
      const prod = productMap.get(item.productId);
      if (!prod) {
        throw new ServiceError(`Product not found: ${item.productId}`, 400);
      }
      const lineTotalPaise = Math.round(item.purchasePricePaise * item.quantity);
      totalCostPaise += lineTotalPaise;
      return { ...item, product: prod, lineTotalPaise };
    });

    const receipt = await prisma.$transaction(async (tx) => {
      const created = await tx.stockReceipt.create({
        data: {
          vendorId: ctx.vendor.id,
          supplierId: input.supplierId || null,
          unlistedSupplier: input.unlistedSupplier?.trim() || null,
          receiptDate: input.receiptDate ? new Date(input.receiptDate) : new Date(),
          recordedByUserId: ctx.user.id,
          invoiceReference: input.invoiceReference?.trim() || null,
          notes: input.notes?.trim() || null,
          totalCostPaise,
          verificationStatus: input.confirmImmediately ? "CONFIRMED" : "DRAFT",
          confirmedAt: input.confirmImmediately ? new Date() : null,
          confirmedByUserId: input.confirmImmediately ? ctx.user.id : null,
          items: {
            create: preparedItems.map((i) => ({
              productId: i.productId,
              quantity: new Prisma.Decimal(i.quantity.toFixed(4)),
              unit: i.unit,
              purchasePricePaise: i.purchasePricePaise,
              lineTotalPaise: i.lineTotalPaise,
            })),
          },
        },
        include: { items: true },
      });

      if (input.confirmImmediately) {
        for (const item of preparedItems) {
          const convertedQty = convertUnit(item.quantity, item.unit, item.product.unit);
          await recordStockMovement(tx, {
            vendorId: ctx.vendor.id,
            productId: item.productId,
            quantityDelta: convertedQty,
            unit: item.product.unit,
            movementType: "STOCK_RECEIPT",
            sourceType: "STOCK_RECEIPT",
            sourceId: created.id,
            performedById: ctx.user.id,
            reason: `Stock receipt ${created.invoiceReference || created.id.slice(-6)}`,
          });
        }
      }

      return created;
    });

    return NextResponse.json({ receipt }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
