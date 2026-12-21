import type { PaymentMethod, Prisma, PrismaClient } from "@prisma/client";
import { ServiceError } from "../api-utils";
import { consumeInventoryForSale, reverseInventoryForSale } from "./inventory.service";
import { createNotification } from "./notifications.service";

type DbClient = PrismaClient | Prisma.TransactionClient;

export interface CreateSaleInput {
  vendorId: string;
  employeeId: string;
  actorUserId: string;
  actorRole: string; // VENDOR_ADMIN | EMPLOYEE
  idempotencyKey: string;
  items: Array<{ productId: string; quantity: number }>;
  payments: Array<{ method: PaymentMethod; amountPaise: number; reference?: string }>;
  customerId?: string | null;
  dueDate?: Date | null;
  clientCreatedAt?: Date | null;
  isOfflineSync?: boolean;
  notes?: string | null;
}

export async function createSaleAtomic(db: PrismaClient, input: CreateSaleInput) {
  if (!input.items.length) {
    throw new ServiceError("Sale must contain at least one item", 400);
  }
  if (!input.payments.length) {
    throw new ServiceError("Sale must include at least one payment method", 400);
  }

  return db.$transaction(async (tx) => {
    // 1. Idempotency check
    const existing = await tx.sale.findUnique({
      where: {
        vendorId_idempotencyKey: {
          vendorId: input.vendorId,
          idempotencyKey: input.idempotencyKey,
        },
      },
      include: { items: true, payments: true },
    });
    if (existing) {
      return { sale: existing, deduplicated: true };
    }

    const vendor = await tx.vendor.findUnique({ where: { id: input.vendorId } });
    if (!vendor || vendor.status === "SUSPENDED") {
      throw new ServiceError("Vendor is not active", 403);
    }

    // 2. Check active shift if required by vendor policy
    const openShift = await tx.attendanceShift.findFirst({
      where: {
        vendorId: input.vendorId,
        employeeId: input.employeeId,
        status: "OPEN",
      },
      orderBy: { startAt: "desc" },
    });

    if (vendor.requireActiveShiftForSales && !openShift && !input.isOfflineSync) {
      throw new ServiceError("Please start your shift before recording sales.", 400, "SHIFT_REQUIRED");
    }

    // 3. Authoritative server-side product & price lookup
    const productIds = input.items.map((i) => i.productId);
    const products = await tx.product.findMany({
      where: {
        vendorId: input.vendorId,
        id: { in: productIds },
        active: true,
      },
      include: { recipe: true },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    let totalPaise = 0;

    const preparedItems: Array<{
      productId: string;
      productNameSnapshot: string;
      unitPricePaise: number;
      quantity: number;
      lineTotalPaise: number;
      recipeVersionId: string | null;
      productUnit: string;
    }> = [];

    for (const reqItem of input.items) {
      if (!Number.isInteger(reqItem.quantity) || reqItem.quantity <= 0) {
        throw new ServiceError("Item quantity must be a positive integer", 400);
      }
      const product = productMap.get(reqItem.productId);
      if (!product) {
        throw new ServiceError(`Product not found or inactive: ${reqItem.productId}`, 400);
      }
      if (product.productType === "RAW_MATERIAL") {
        throw new ServiceError(`${product.name} is a raw material and cannot be sold directly`, 400);
      }
      const lineTotalPaise = product.sellingPricePaise * reqItem.quantity;
      totalPaise += lineTotalPaise;
      preparedItems.push({
        productId: product.id,
        productNameSnapshot: product.name,
        unitPricePaise: product.sellingPricePaise,
        quantity: reqItem.quantity,
        lineTotalPaise,
        recipeVersionId: product.recipe?.activeVersionId ?? null,
        productUnit: product.unit,
      });
    }

    // 4. Validate payment allocation matches authoritative totalPaise
    const paymentSum = input.payments.reduce((acc, p) => acc + p.amountPaise, 0);
    if (paymentSum !== totalPaise) {
      throw new ServiceError(
        `Payment total (${paymentSum} paise) does not match sale total (${totalPaise} paise)`,
        400
      );
    }
    for (const p of input.payments) {
      if (!Number.isInteger(p.amountPaise) || p.amountPaise <= 0) {
        throw new ServiceError("Payment amounts must be positive integers (paise)", 400);
      }
    }

    const udhariPaise = input.payments
      .filter((p) => p.method === "UDHARI")
      .reduce((acc, p) => acc + p.amountPaise, 0);

    const cashPaise = input.payments
      .filter((p) => p.method === "CASH")
      .reduce((acc, p) => acc + p.amountPaise, 0);

    let requiresApproval = false;
    let approvalReason = "";

    // 5. Udhari permission, limit, and concurrency-safe locking
    if (udhariPaise > 0) {
      if (!input.customerId) {
        throw new ServiceError("Customer selection is required for Udhari sales", 400);
      }

      if (input.isOfflineSync && !vendor.offlineUdhariEnabled) {
        throw new ServiceError("Offline Udhari is disabled by vendor policy", 403, "OFFLINE_UDHARI_DISABLED");
      }

      if (input.actorRole !== "VENDOR_ADMIN") {
        const perm = await tx.creditPermission.findUnique({
          where: { employeeId: input.employeeId },
        });
        if (!perm || !perm.canRecordUdhari) {
          throw new ServiceError("You do not have permission to record Udhari sales", 403);
        }
        if (
          perm.employeeCreditLimitType !== "NONE_NA" &&
          perm.employeeCreditLimitPaise !== null &&
          udhariPaise > perm.employeeCreditLimitPaise
        ) {
          requiresApproval = true;
          approvalReason = `Exceeds employee credit limit (${perm.employeeCreditLimitPaise} paise)`;
        }
      }

      // Row-level lock on customer_credit_accounts to prevent concurrent limit bypass
      await tx.$executeRaw`SELECT id FROM customer_credit_accounts WHERE "customerId" = ${input.customerId} AND "vendorId" = ${input.vendorId} FOR UPDATE`;

      const customer = await tx.customer.findFirst({
        where: { id: input.customerId, vendorId: input.vendorId },
        include: { creditAccount: true },
      });

      if (!customer || customer.status !== "ACTIVE") {
        throw new ServiceError("Customer account is not active for credit", 400);
      }

      const currentBalance = customer.creditAccount?.cachedBalancePaise ?? 0;
      const projectedBalance = currentBalance + udhariPaise;

      if (projectedBalance > customer.creditLimitPaise) {
        if (vendor.udhariApprovalMode === "AUTO_WITHIN_LIMIT" && input.actorRole !== "VENDOR_ADMIN") {
          requiresApproval = true;
          approvalReason = `Projected balance (${projectedBalance}) exceeds customer limit (${customer.creditLimitPaise})`;
        } else if (input.actorRole !== "VENDOR_ADMIN") {
          requiresApproval = true;
          approvalReason = `Customer credit limit exceeded`;
        }
      }

      if (vendor.udhariApprovalMode === "EVERY_CREDIT_SALE" && input.actorRole !== "VENDOR_ADMIN") {
        requiresApproval = true;
        approvalReason = "Vendor policy requires approval for every credit sale";
      } else if (
        vendor.udhariApprovalMode === "ABOVE_THRESHOLD" &&
        udhariPaise > vendor.udhariApprovalThreshold &&
        input.actorRole !== "VENDOR_ADMIN"
      ) {
        requiresApproval = true;
        approvalReason = `Udhari amount exceeds threshold (${vendor.udhariApprovalThreshold} paise)`;
      }
    }

    // 6. Create Sale record
    const saleStatus = requiresApproval ? "PENDING_APPROVAL" : "COMPLETED";

    const sale = await tx.sale.create({
      data: {
        vendorId: input.vendorId,
        employeeId: input.employeeId,
        shiftId: openShift?.id ?? null,
        customerId: input.customerId ?? null,
        idempotencyKey: input.idempotencyKey,
        totalPaise,
        status: saleStatus,
        isOfflineSync: input.isOfflineSync ?? false,
        clientCreatedAt: input.clientCreatedAt ?? null,
        notes: input.notes ?? null,
        items: {
          create: preparedItems.map((i) => ({
            productId: i.productId,
            productNameSnapshot: i.productNameSnapshot,
            unitPricePaise: i.unitPricePaise,
            quantity: i.quantity,
            lineTotalPaise: i.lineTotalPaise,
            recipeVersionId: i.recipeVersionId,
          })),
        },
        payments: {
          create: input.payments.map((p) => ({
            method: p.method,
            amountPaise: p.amountPaise,
            reference: p.reference ?? null,
          })),
        },
      },
      include: { items: true, payments: true },
    });

    if (requiresApproval && input.customerId) {
      await tx.creditApproval.create({
        data: {
          vendorId: input.vendorId,
          saleId: sale.id,
          customerId: input.customerId,
          requestedById: input.actorUserId,
          amountPaise: udhariPaise,
          reason: approvalReason,
          status: "PENDING",
        },
      });

      await createNotification(tx, {
        vendorId: input.vendorId,
        type: "APPROVAL_REQUEST",
        title: "Credit Sale Approval Required",
        message: `Employee requested ₹${(udhariPaise / 100).toFixed(2)} Udhari: ${approvalReason}`,
      });

      return { sale, deduplicated: false, pendingApproval: true };
    }

    // 7. Complete financial & inventory side effects atomically
    await completeSaleSideEffects(tx, {
      vendorId: input.vendorId,
      saleId: sale.id,
      employeeId: input.employeeId,
      actorUserId: input.actorUserId,
      customerId: input.customerId ?? null,
      dueDate: input.dueDate ?? null,
      udhariPaise,
      cashPaise,
      items: preparedItems,
    });

    return { sale, deduplicated: false, pendingApproval: false };
  });
}

export async function completeSaleSideEffects(
  tx: DbClient,
  params: {
    vendorId: string;
    saleId: string;
    employeeId: string;
    actorUserId: string;
    customerId: string | null;
    dueDate: Date | null;
    udhariPaise: number;
    cashPaise: number;
    items: Array<{
      productId: string;
      productUnit: string;
      quantity: number;
      recipeVersionId: string | null;
    }>;
  }
) {
  await consumeInventoryForSale(tx, {
    vendorId: params.vendorId,
    saleId: params.saleId,
    performedById: params.actorUserId,
    items: params.items,
  });

  if (params.udhariPaise > 0 && params.customerId) {
    await tx.creditTransaction.create({
      data: {
        vendorId: params.vendorId,
        customerId: params.customerId,
        type: "CREDIT_ISSUANCE",
        amountPaise: params.udhariPaise,
        remainingPaise: params.udhariPaise,
        dueDate: params.dueDate,
        sourceSaleId: params.saleId,
        performedById: params.actorUserId,
        notes: `Sale ${params.saleId}`,
      },
    });

    const preview = `₹${(params.udhariPaise / 100).toFixed(0)} • POS Sale`;
    await tx.customerCreditAccount.upsert({
      where: { customerId: params.customerId },
      update: {
        cachedBalancePaise: { increment: params.udhariPaise },
        lastActivityAt: new Date(),
        lastPreviewText: preview,
        lastPreviewType: "UDHARI",
      },
      create: {
        vendorId: params.vendorId,
        customerId: params.customerId,
        cachedBalancePaise: params.udhariPaise,
        lastActivityAt: new Date(),
        lastPreviewText: preview,
        lastPreviewType: "UDHARI",
      },
    });

    await createNotification(tx, {
      vendorId: params.vendorId,
      type: "NEW_UDHARI",
      title: "New Udhari Recorded",
      message: `₹${(params.udhariPaise / 100).toFixed(2)} credit issued on sale ${params.saleId.slice(-6)}`,
    });
  }

  if (params.cashPaise > 0) {
    let cashAccount = await tx.cashAccount.findUnique({
      where: { employeeId: params.employeeId },
    });
    if (!cashAccount) {
      cashAccount = await tx.cashAccount.create({
        data: {
          vendorId: params.vendorId,
          employeeId: params.employeeId,
          label: "Employee Cash Custody",
        },
      });
    }

    await tx.cashMovement.create({
      data: {
        vendorId: params.vendorId,
        cashAccountId: cashAccount.id,
        type: "CASH_SALE",
        amountPaise: params.cashPaise,
        sourceType: "SALE",
        sourceId: params.saleId,
        performedById: params.actorUserId,
        notes: `Cash sale ${params.saleId}`,
      },
    });

    await tx.cashAccount.update({
      where: { id: cashAccount.id },
      data: { cachedBalancePaise: { increment: params.cashPaise } },
    });
  }
}

export async function reverseSaleAtomic(
  db: PrismaClient,
  params: {
    vendorId: string;
    saleId: string;
    reason: string;
    requestedById: string;
    approvedById: string;
  }
) {
  return db.$transaction(async (tx) => {
    const sale = await tx.sale.findFirst({
      where: { id: params.saleId, vendorId: params.vendorId },
      include: { payments: true, reversal: true },
    });
    if (!sale) {
      throw new ServiceError("Sale not found", 404);
    }
    if (sale.status !== "COMPLETED" || sale.reversal) {
      throw new ServiceError("Only completed, non-reversed sales can be reversed", 400);
    }

    const reversal = await tx.saleReversal.create({
      data: {
        vendorId: params.vendorId,
        saleId: sale.id,
        reason: params.reason,
        requestedById: params.requestedById,
        approvedById: params.approvedById,
      },
    });

    await tx.sale.update({
      where: { id: sale.id },
      data: { status: "REVERSED" },
    });

    await reverseInventoryForSale(tx, {
      vendorId: params.vendorId,
      saleId: sale.id,
      performedById: params.approvedById,
      reason: `Sale reversal: ${params.reason}`,
    });

    const udhariPaise = sale.payments
      .filter((p) => p.method === "UDHARI")
      .reduce((acc, p) => acc + p.amountPaise, 0);

    if (udhariPaise > 0 && sale.customerId) {
      await tx.creditTransaction.create({
        data: {
          vendorId: params.vendorId,
          customerId: sale.customerId,
          type: "CREDIT_REVERSAL",
          amountPaise: udhariPaise,
          remainingPaise: 0,
          sourceSaleId: sale.id,
          performedById: params.approvedById,
          notes: `Reversal of sale ${sale.id}: ${params.reason}`,
        },
      });

      await tx.customerCreditAccount.update({
        where: { customerId: sale.customerId },
        data: { cachedBalancePaise: { decrement: udhariPaise } },
      });
    }

    const cashPaise = sale.payments
      .filter((p) => p.method === "CASH")
      .reduce((acc, p) => acc + p.amountPaise, 0);

    if (cashPaise > 0) {
      const cashAccount = await tx.cashAccount.findUnique({
        where: { employeeId: sale.employeeId },
      });
      if (cashAccount) {
        await tx.cashMovement.create({
          data: {
            vendorId: params.vendorId,
            cashAccountId: cashAccount.id,
            type: "AUTHORISED_WITHDRAWAL",
            amountPaise: -cashPaise,
            sourceType: "SALE_REVERSAL",
            sourceId: sale.id,
            performedById: params.approvedById,
            notes: `Cash reversal for sale ${sale.id}: ${params.reason}`,
          },
        });
        await tx.cashAccount.update({
          where: { id: cashAccount.id },
          data: { cachedBalancePaise: { decrement: cashPaise } },
        });
      }
    }

    return reversal;
  });
}
