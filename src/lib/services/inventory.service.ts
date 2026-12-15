import { Prisma, type PrismaClient, type StockMovementType } from "@prisma/client";
import { convertUnit } from "../format";
import { createNotification } from "./notifications.service";

type DbClient = PrismaClient | Prisma.TransactionClient;

export async function getExpectedStockMap(
  db: DbClient,
  vendorId: string,
  productIds?: string[]
): Promise<Map<string, number>> {
  const rows = await db.stockMovement.groupBy({
    by: ["productId"],
    where: {
      vendorId,
      ...(productIds && productIds.length > 0 ? { productId: { in: productIds } } : {}),
    },
    _sum: {
      quantityDelta: true,
    },
  });

  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(row.productId, Number(row._sum.quantityDelta ?? 0));
  }
  return map;
}

export async function recordStockMovement(
  db: DbClient,
  params: {
    vendorId: string;
    productId: string;
    quantityDelta: number;
    unit: string;
    movementType: StockMovementType;
    sourceType?: string;
    sourceId?: string;
    performedById: string;
    reason?: string;
  }
) {
  return db.stockMovement.create({
    data: {
      vendorId: params.vendorId,
      productId: params.productId,
      quantityDelta: new Prisma.Decimal(params.quantityDelta.toFixed(4)),
      unit: params.unit,
      movementType: params.movementType,
      sourceType: params.sourceType ?? null,
      sourceId: params.sourceId ?? null,
      performedById: params.performedById,
      reason: params.reason ?? null,
    },
  });
}

export async function consumeInventoryForSale(
  db: DbClient,
  params: {
    vendorId: string;
    saleId: string;
    performedById: string;
    items: Array<{
      productId: string;
      productUnit: string;
      quantity: number;
      recipeVersionId: string | null;
    }>;
  }
) {
  for (const item of params.items) {
    if (item.recipeVersionId) {
      const ingredients = await db.recipeIngredient.findMany({
        where: { recipeVersionId: item.recipeVersionId },
        include: { ingredientProduct: true },
      });

      for (const ing of ingredients) {
        const perUnitQty = Number(ing.quantity);
        const totalIngQty = perUnitQty * item.quantity;
        const convertedQty = convertUnit(totalIngQty, ing.unit, ing.ingredientProduct.unit);

        await recordStockMovement(db, {
          vendorId: params.vendorId,
          productId: ing.ingredientProductId,
          quantityDelta: -convertedQty,
          unit: ing.ingredientProduct.unit,
          movementType: "SALE_CONSUMPTION",
          sourceType: "SALE",
          sourceId: params.saleId,
          performedById: params.performedById,
          reason: `Recipe consumption for sale ${params.saleId}`,
        });
      }
    } else {
      await recordStockMovement(db, {
        vendorId: params.vendorId,
        productId: item.productId,
        quantityDelta: -item.quantity,
        unit: item.productUnit,
        movementType: "SALE_CONSUMPTION",
        sourceType: "SALE",
        sourceId: params.saleId,
        performedById: params.performedById,
        reason: `Direct stock sale ${params.saleId}`,
      });
    }
  }
}

export async function reverseInventoryForSale(
  db: DbClient,
  params: {
    vendorId: string;
    saleId: string;
    performedById: string;
    reason: string;
  }
) {
  const movements = await db.stockMovement.findMany({
    where: {
      vendorId: params.vendorId,
      sourceType: "SALE",
      sourceId: params.saleId,
      movementType: "SALE_CONSUMPTION",
    },
  });

  for (const mov of movements) {
    const delta = Number(mov.quantityDelta);
    await recordStockMovement(db, {
      vendorId: params.vendorId,
      productId: mov.productId,
      quantityDelta: -delta, // negate negative consumption -> positive restoration
      unit: mov.unit,
      movementType: "REVERSAL",
      sourceType: "SALE_REVERSAL",
      sourceId: params.saleId,
      performedById: params.performedById,
      reason: params.reason,
    });
  }
}

export async function reconcilePhysicalStock(
  db: DbClient,
  params: {
    vendorId: string;
    productId: string;
    actualQty: number;
    reason: string;
    recordedById: string;
  }
) {
  const product = await db.product.findFirst({
    where: { id: params.productId, vendorId: params.vendorId },
  });
  if (!product) {
    throw new Error("Product not found");
  }

  const stockMap = await getExpectedStockMap(db, params.vendorId, [params.productId]);
  const expectedQty = stockMap.get(params.productId) ?? 0;
  const differenceQty = params.actualQty - expectedQty;

  const adjustment = await db.stockAdjustment.create({
    data: {
      vendorId: params.vendorId,
      productId: params.productId,
      expectedQty: new Prisma.Decimal(expectedQty.toFixed(4)),
      actualQty: new Prisma.Decimal(params.actualQty.toFixed(4)),
      differenceQty: new Prisma.Decimal(differenceQty.toFixed(4)),
      reason: params.reason,
      recordedById: params.recordedById,
    },
  });

  if (Math.abs(differenceQty) > 0.0001) {
    await recordStockMovement(db, {
      vendorId: params.vendorId,
      productId: params.productId,
      quantityDelta: differenceQty,
      unit: product.unit,
      movementType: "STOCK_ADJUSTMENT",
      sourceType: "ADJUSTMENT",
      sourceId: adjustment.id,
      performedById: params.recordedById,
      reason: params.reason,
    });

    await createNotification(db, {
      vendorId: params.vendorId,
      type: "INVENTORY_DISCREPANCY",
      title: `Stock discrepancy: ${product.name}`,
      message: `Expected ${expectedQty} ${product.unit}, counted ${params.actualQty} ${product.unit} (diff ${differenceQty.toFixed(2)}). Reason: ${params.reason}`,
    });
  }

  return adjustment;
}
