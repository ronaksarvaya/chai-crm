import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";

const updateProductSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  productType: z.enum(["RAW_MATERIAL", "SELLABLE", "BOTH"]).optional(),
  icon: z.string().min(1).max(40).optional(),
  unit: z.string().min(1).max(15).optional(),
  sellingPricePaise: z.number().int().nonnegative().optional(),
  purchasePricePaise: z.number().int().nonnegative().optional(),
  lowStockThreshold: z.number().nonnegative().optional(),
  active: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const { id } = await context.params;
    const body = await req.json();
    const input = updateProductSchema.parse(body);

    const existing = await prisma.product.findFirst({
      where: { id, vendorId: ctx.vendor.id },
    });
    if (!existing) {
      throw new ServiceError("Product not found", 404);
    }

    const product = await prisma.product.update({
      where: { id: existing.id },
      data: {
        ...input,
        name: input.name?.trim(),
        unit: input.unit?.trim(),
      },
    });

    return NextResponse.json({ product });
  } catch (err) {
    return handleApiError(err);
  }
}
