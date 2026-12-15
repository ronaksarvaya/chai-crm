import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { getExpectedStockMap } from "@/lib/services/inventory.service";

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const products = await prisma.product.findMany({
      where: { vendorId: ctx.vendor.id, active: true },
      orderBy: { name: "asc" },
    });

    const stockMap = await getExpectedStockMap(
      prisma,
      ctx.vendor.id,
      products.map((p) => p.id)
    );

    const items = products.map((p) => {
      const expectedStock = stockMap.get(p.id) ?? 0;
      const threshold = Number(p.lowStockThreshold);
      return {
        id: p.id,
        name: p.name,
        productType: p.productType,
        unit: p.unit,
        icon: p.icon,
        expectedStock,
        lowStockThreshold: threshold,
        isLowStock: threshold > 0 && expectedStock <= threshold,
      };
    });

    const movements = await prisma.stockMovement.findMany({
      where: { vendorId: ctx.vendor.id },
      include: { product: { select: { name: true, unit: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    const adjustments = await prisma.stockAdjustment.findMany({
      where: { vendorId: ctx.vendor.id },
      include: { product: { select: { name: true, unit: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ items, movements, adjustments });
  } catch (err) {
    return handleApiError(err);
  }
}
