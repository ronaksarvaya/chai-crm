import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { getExpectedStockMap } from "@/lib/services/inventory.service";

const createProductSchema = z.object({
  name: z.string().min(1).max(100),
  categoryName: z.string().max(60).optional(),
  productType: z.enum(["RAW_MATERIAL", "SELLABLE", "BOTH"]).default("SELLABLE"),
  icon: z.string().min(1).max(40).default("Coffee"),
  unit: z.string().min(1).max(15).default("pcs"),
  sellingPricePaise: z.number().int().nonnegative().default(0),
  purchasePricePaise: z.number().int().nonnegative().default(0),
  lowStockThreshold: z.number().nonnegative().default(0),
});

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const includeInactive = req.nextUrl.searchParams.get("includeInactive") === "true";

    const products = await prisma.product.findMany({
      where: {
        vendorId: ctx.vendor.id,
        ...(includeInactive ? {} : { active: true }),
      },
      include: {
        category: true,
        recipe: {
          include: {
            versions: {
              orderBy: { version: "desc" },
              take: 1,
              include: { ingredients: { include: { ingredientProduct: true } } },
            },
          },
        },
      },
      orderBy: [{ name: "asc" }],
    });

    const stockMap = await getExpectedStockMap(
      prisma,
      ctx.vendor.id,
      products.map((p) => p.id)
    );

    const enriched = products.map((p) => ({
      ...p,
      expectedStock: stockMap.get(p.id) ?? 0,
    }));

    return NextResponse.json({ products: enriched });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = createProductSchema.parse(body);

    const dup = await prisma.product.findUnique({
      where: { vendorId_name: { vendorId: ctx.vendor.id, name: input.name.trim() } },
    });
    if (dup) {
      throw new ServiceError("A product with this name already exists", 409);
    }

    let categoryId: string | null = null;
    if (input.categoryName?.trim()) {
      const cat = await prisma.productCategory.upsert({
        where: { vendorId_name: { vendorId: ctx.vendor.id, name: input.categoryName.trim() } },
        update: {},
        create: { vendorId: ctx.vendor.id, name: input.categoryName.trim() },
      });
      categoryId = cat.id;
    }

    const product = await prisma.product.create({
      data: {
        vendorId: ctx.vendor.id,
        categoryId,
        name: input.name.trim(),
        productType: input.productType,
        icon: input.icon,
        unit: input.unit.trim(),
        sellingPricePaise: input.sellingPricePaise,
        purchasePricePaise: input.purchasePricePaise,
        lowStockThreshold: input.lowStockThreshold,
      },
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
