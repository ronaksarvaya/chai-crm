import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { reconcilePhysicalStock, recordStockMovement } from "@/lib/services/inventory.service";

const adjustmentSchema = z.discriminatedUnion("mode", [
  z.object({
    mode: z.literal("RECONCILE"),
    productId: z.string().min(1),
    actualQty: z.number().nonnegative(),
    reason: z.string().min(3).max(300),
  }),
  z.object({
    mode: z.literal("MOVEMENT"),
    productId: z.string().min(1),
    movementType: z.enum(["OPENING_STOCK", "SPOILAGE", "WASTAGE", "PERSONAL_CONSUMPTION"]),
    quantity: z.number().positive(),
    reason: z.string().min(3).max(300),
  }),
]);

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = adjustmentSchema.parse(body);

    const product = await prisma.product.findFirst({
      where: { id: input.productId, vendorId: ctx.vendor.id },
    });
    if (!product) {
      throw new ServiceError("Product not found", 404);
    }

    if (input.mode === "RECONCILE") {
      const adjustment = await prisma.$transaction((tx) =>
        reconcilePhysicalStock(tx as unknown as typeof prisma, {
          vendorId: ctx.vendor.id,
          productId: input.productId,
          actualQty: input.actualQty,
          reason: input.reason,
          recordedById: ctx.user.id,
        })
      );
      return NextResponse.json({ adjustment }, { status: 201 });
    }

    const delta = input.movementType === "OPENING_STOCK" ? input.quantity : -input.quantity;
    const movement = await recordStockMovement(prisma, {
      vendorId: ctx.vendor.id,
      productId: input.productId,
      quantityDelta: delta,
      unit: product.unit,
      movementType: input.movementType,
      sourceType: "MANUAL",
      performedById: ctx.user.id,
      reason: input.reason,
    });

    return NextResponse.json({ movement }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
