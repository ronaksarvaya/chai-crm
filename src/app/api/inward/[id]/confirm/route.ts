import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { recordStockMovement } from "@/lib/services/inventory.service";
import { convertUnit } from "@/lib/format";

export async function POST(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const { id } = await context.params;

    const receipt = await prisma.stockReceipt.findFirst({
      where: { id, vendorId: ctx.vendor.id },
      include: { items: { include: { product: true } } },
    });
    if (!receipt) {
      throw new ServiceError("Stock receipt not found", 404);
    }
    if (receipt.verificationStatus !== "DRAFT") {
      throw new ServiceError("Only DRAFT receipts can be confirmed", 400);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.stockReceipt.update({
        where: { id: receipt.id },
        data: {
          verificationStatus: "CONFIRMED",
          confirmedAt: new Date(),
          confirmedByUserId: ctx.user.id,
        },
      });

      for (const item of receipt.items) {
        const convertedQty = convertUnit(Number(item.quantity), item.unit, item.product.unit);
        await recordStockMovement(tx, {
          vendorId: ctx.vendor.id,
          productId: item.productId,
          quantityDelta: convertedQty,
          unit: item.product.unit,
          movementType: "STOCK_RECEIPT",
          sourceType: "STOCK_RECEIPT",
          sourceId: receipt.id,
          performedById: ctx.user.id,
          reason: `Confirmed stock receipt ${receipt.invoiceReference || receipt.id.slice(-6)}`,
        });
      }

      return res;
    });

    return NextResponse.json({ receipt: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
