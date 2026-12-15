import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";

const recipeSchema = z.object({
  notes: z.string().max(300).optional(),
  ingredients: z
    .array(
      z.object({
        ingredientProductId: z.string().min(1),
        quantity: z.number().positive(),
        unit: z.string().min(1).max(15),
      })
    )
    .min(1),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireVendorContext();
    const { id } = await context.params;

    const recipe = await prisma.productRecipe.findFirst({
      where: { productId: id, vendorId: ctx.vendor.id },
      include: {
        versions: {
          orderBy: { version: "desc" },
          include: {
            ingredients: {
              include: { ingredientProduct: { select: { id: true, name: true, unit: true } } },
            },
          },
        },
      },
    });

    return NextResponse.json({ recipe });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const { id } = await context.params;
    const body = await req.json();
    const input = recipeSchema.parse(body);

    const product = await prisma.product.findFirst({
      where: { id, vendorId: ctx.vendor.id },
    });
    if (!product) {
      throw new ServiceError("Product not found", 404);
    }

    const version = await prisma.$transaction(async (tx) => {
      let recipe = await tx.productRecipe.findUnique({
        where: { productId: product.id },
        include: { versions: { orderBy: { version: "desc" }, take: 1 } },
      });

      if (!recipe) {
        recipe = await tx.productRecipe.create({
          data: { vendorId: ctx.vendor.id, productId: product.id },
          include: { versions: true },
        });
      }

      const nextVersion = (recipe.versions[0]?.version ?? 0) + 1;

      const createdVersion = await tx.recipeVersion.create({
        data: {
          recipeId: recipe.id,
          version: nextVersion,
          notes: input.notes ?? null,
          ingredients: {
            create: input.ingredients.map((ing) => ({
              ingredientProductId: ing.ingredientProductId,
              quantity: new Prisma.Decimal(ing.quantity.toFixed(4)),
              unit: ing.unit.trim(),
            })),
          },
        },
        include: { ingredients: true },
      });

      await tx.productRecipe.update({
        where: { id: recipe.id },
        data: { activeVersionId: createdVersion.id },
      });

      return createdVersion;
    });

    return NextResponse.json({ version }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
