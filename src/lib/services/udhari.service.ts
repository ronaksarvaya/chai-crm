import type { PaymentMethod, PaymentVerificationMethod, Prisma, PrismaClient } from "@prisma/client";
import { ServiceError } from "../api-utils";
import { generateSecureToken } from "../auth";
import { createNotification } from "./notifications.service";
import { completeSaleSideEffects } from "./sales.service";

type DbClient = PrismaClient | Prisma.TransactionClient;

export async function computeLedgerBalancePaise(
  db: DbClient,
  vendorId: string,
  customerId: string
): Promise<number> {
  const txs = await db.creditTransaction.findMany({
    where: { vendorId, customerId },
    select: { type: true, amountPaise: true },
  });

  let balance = 0;
  for (const t of txs) {
    switch (t.type) {
      case "CREDIT_ISSUANCE":
      case "REPAYMENT_REVERSAL":
        balance += t.amountPaise;
        break;
      case "REPAYMENT":
      case "CREDIT_REVERSAL":
      case "WRITE_OFF":
        balance -= t.amountPaise;
        break;
      case "ADJUSTMENT":
        balance += t.amountPaise; // signed adjustment
        break;
    }
  }
  return balance;
}

export async function collectRepaymentAtomic(
  db: PrismaClient,
  params: {
    vendorId: string;
    customerId: string;
    collectedByEmployeeId: string | null;
    collectedByUserId: string;
    actorRole: string;
    amountPaise: number;
    method: PaymentMethod;
    manualAllocations?: Array<{ creditTransactionId: string; amountPaise: number }>;
    notes?: string;
    verificationMethod?: PaymentVerificationMethod;
  }
) {
  if (!Number.isInteger(params.amountPaise) || params.amountPaise <= 0) {
    throw new ServiceError("Repayment amount must be a positive integer (paise)", 400);
  }

  return db.$transaction(async (tx) => {
    if (params.actorRole !== "VENDOR_ADMIN" && params.collectedByEmployeeId) {
      const perm = await tx.creditPermission.findUnique({
        where: { employeeId: params.collectedByEmployeeId },
      });
      if (!perm || !perm.canCollectRepayments) {
        throw new ServiceError("You do not have permission to collect repayments", 403);
      }
    }

    await tx.$executeRaw`SELECT id FROM customer_credit_accounts WHERE "customerId" = ${params.customerId} AND "vendorId" = ${params.vendorId} FOR UPDATE`;

    const customer = await tx.customer.findFirst({
      where: { id: params.customerId, vendorId: params.vendorId },
      include: { creditAccount: true },
    });
    if (!customer) {
      throw new ServiceError("Customer not found", 404);
    }

    const outstanding = await computeLedgerBalancePaise(tx, params.vendorId, params.customerId);
    if (params.amountPaise > outstanding) {
      throw new ServiceError(
        `Repayment (${params.amountPaise} paise) exceeds outstanding balance (${outstanding} paise)`,
        400
      );
    }

    const receiptNumber = `RCP-${Date.now().toString(36).toUpperCase()}-${generateSecureToken(3).toUpperCase()}`;

    const payment = await tx.customerPayment.create({
      data: {
        vendorId: params.vendorId,
        customerId: params.customerId,
        collectedByEmployeeId: params.collectedByEmployeeId,
        collectedByUserId: params.collectedByUserId,
        amountPaise: params.amountPaise,
        method: params.method,
        receiptNumber,
        verificationStatus:
          params.verificationMethod && params.verificationMethod !== "NONE"
            ? "PENDING_CUSTOMER_ACK"
            : "UNVERIFIED_EMPLOYEE_RECORDED",
        notes: params.notes ?? null,
      },
    });

    await tx.creditTransaction.create({
      data: {
        vendorId: params.vendorId,
        customerId: params.customerId,
        type: "REPAYMENT",
        amountPaise: params.amountPaise,
        remainingPaise: 0,
        sourcePaymentId: payment.id,
        performedById: params.collectedByUserId,
        notes: `Repayment ${receiptNumber} (${params.method})`,
      },
    });

    // Payment allocation: Manual (if provided) or FIFO
    if (params.manualAllocations && params.manualAllocations.length > 0) {
      const allocSum = params.manualAllocations.reduce((s, a) => s + a.amountPaise, 0);
      if (allocSum > params.amountPaise) {
        throw new ServiceError("Manual allocation total exceeds payment amount", 400);
      }
      for (const alloc of params.manualAllocations) {
        const creditTx = await tx.creditTransaction.findFirst({
          where: {
            id: alloc.creditTransactionId,
            vendorId: params.vendorId,
            customerId: params.customerId,
            type: "CREDIT_ISSUANCE",
          },
        });
        if (!creditTx || creditTx.remainingPaise < alloc.amountPaise) {
          throw new ServiceError("Invalid manual allocation target or amount", 400);
        }
        await tx.paymentAllocation.create({
          data: {
            paymentId: payment.id,
            creditTransactionId: creditTx.id,
            amountPaise: alloc.amountPaise,
          },
        });
        await tx.creditTransaction.update({
          where: { id: creditTx.id },
          data: { remainingPaise: { decrement: alloc.amountPaise } },
        });
      }
    } else {
      let remainingToAllocate = params.amountPaise;
      const openCredits = await tx.creditTransaction.findMany({
        where: {
          vendorId: params.vendorId,
          customerId: params.customerId,
          type: "CREDIT_ISSUANCE",
          remainingPaise: { gt: 0 },
        },
        orderBy: { createdAt: "asc" },
      });

      for (const creditTx of openCredits) {
        if (remainingToAllocate <= 0) break;
        const allocAmount = Math.min(remainingToAllocate, creditTx.remainingPaise);
        await tx.paymentAllocation.create({
          data: {
            paymentId: payment.id,
            creditTransactionId: creditTx.id,
            amountPaise: allocAmount,
          },
        });
        await tx.creditTransaction.update({
          where: { id: creditTx.id },
          data: { remainingPaise: { decrement: allocAmount } },
        });
        remainingToAllocate -= allocAmount;
      }
    }

    const newBalance = outstanding - params.amountPaise;
    await tx.customerCreditAccount.upsert({
      where: { customerId: params.customerId },
      update: { cachedBalancePaise: newBalance },
      create: {
        vendorId: params.vendorId,
        customerId: params.customerId,
        cachedBalancePaise: newBalance,
      },
    });

    // If collected in cash, increase collector's cash custody (NOT revenue)
    if (params.method === "CASH") {
      let cashAccount = params.collectedByEmployeeId
        ? await tx.cashAccount.findUnique({ where: { employeeId: params.collectedByEmployeeId } })
        : await tx.cashAccount.findFirst({ where: { vendorId: params.vendorId, employeeId: null } });

      if (!cashAccount && params.collectedByEmployeeId) {
        cashAccount = await tx.cashAccount.create({
          data: {
            vendorId: params.vendorId,
            employeeId: params.collectedByEmployeeId,
            label: "Employee Cash Custody",
          },
        });
      }

      if (cashAccount) {
        await tx.cashMovement.create({
          data: {
            vendorId: params.vendorId,
            cashAccountId: cashAccount.id,
            type: "CASH_REPAYMENT",
            amountPaise: params.amountPaise,
            sourceType: "CUSTOMER_PAYMENT",
            sourceId: payment.id,
            performedById: params.collectedByUserId,
            notes: `Udhari repayment ${receiptNumber} from ${customer.name}`,
          },
        });
        await tx.cashAccount.update({
          where: { id: cashAccount.id },
          data: { cachedBalancePaise: { increment: params.amountPaise } },
        });
      }
    }

    await createNotification(tx, {
      vendorId: params.vendorId,
      type: "UDHARI_REPAYMENT",
      title: `Repayment collected: ${customer.name}`,
      message: `₹${(params.amountPaise / 100).toFixed(2)} via ${params.method} (${receiptNumber}). Remaining balance: ₹${(newBalance / 100).toFixed(2)}`,
    });

    return { payment, remainingBalancePaise: newBalance };
  });
}

export async function reviewCreditApprovalAtomic(
  db: PrismaClient,
  params: {
    vendorId: string;
    approvalId: string;
    reviewerUserId: string;
    decision: "APPROVED" | "REJECTED";
    reviewNote?: string;
  }
) {
  return db.$transaction(async (tx) => {
    const approval = await tx.creditApproval.findFirst({
      where: { id: params.approvalId, vendorId: params.vendorId },
      include: {
        sale: {
          include: {
            items: { include: { product: true } },
            payments: true,
          },
        },
      },
    });

    if (!approval) {
      throw new ServiceError("Approval request not found", 404);
    }
    if (approval.status !== "PENDING") {
      throw new ServiceError("Approval request already reviewed", 400);
    }

    await tx.creditApproval.update({
      where: { id: approval.id },
      data: {
        status: params.decision,
        reviewedById: params.reviewerUserId,
        reviewedAt: new Date(),
        reviewNote: params.reviewNote ?? null,
      },
    });

    if (params.decision === "REJECTED") {
      await tx.sale.update({
        where: { id: approval.saleId },
        data: { status: "REJECTED" },
      });
      return { status: "REJECTED", saleId: approval.saleId };
    }

    await tx.sale.update({
      where: { id: approval.saleId },
      data: { status: "COMPLETED" },
    });

    const udhariPaise = approval.sale.payments
      .filter((p) => p.method === "UDHARI")
      .reduce((acc, p) => acc + p.amountPaise, 0);
    const cashPaise = approval.sale.payments
      .filter((p) => p.method === "CASH")
      .reduce((acc, p) => acc + p.amountPaise, 0);

    await completeSaleSideEffects(tx, {
      vendorId: params.vendorId,
      saleId: approval.saleId,
      employeeId: approval.sale.employeeId,
      actorUserId: params.reviewerUserId,
      customerId: approval.customerId,
      dueDate: null,
      udhariPaise,
      cashPaise,
      items: approval.sale.items.map((i) => ({
        productId: i.productId,
        productUnit: i.product.unit,
        quantity: i.quantity,
        recipeVersionId: i.recipeVersionId,
      })),
    });

    return { status: "APPROVED", saleId: approval.saleId };
  });
}
