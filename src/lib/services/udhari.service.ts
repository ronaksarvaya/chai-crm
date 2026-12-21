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
  const rows = await db.$queryRaw<Array<{ balance: bigint | number | null }>>`
    SELECT COALESCE(SUM(
      CASE
        WHEN "type" IN ('CREDIT_ISSUANCE', 'REPAYMENT_REVERSAL', 'ADJUSTMENT') THEN "amountPaise"
        WHEN "type" IN ('REPAYMENT', 'CREDIT_REVERSAL', 'WRITE_OFF') THEN -"amountPaise"
        ELSE 0
      END
    ), 0) AS balance
    FROM credit_transactions
    WHERE "vendorId" = ${vendorId} AND "customerId" = ${customerId}
  `;
  return Number(rows[0]?.balance ?? 0);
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
    const preview = `Paid ₹${(params.amountPaise / 100).toFixed(0)} (${params.method})`;
    await tx.customerCreditAccount.upsert({
      where: { customerId: params.customerId },
      update: {
        cachedBalancePaise: newBalance,
        lastActivityAt: new Date(),
        lastPreviewText: preview,
        lastPreviewType: "PAYMENT",
      },
      create: {
        vendorId: params.vendorId,
        customerId: params.customerId,
        cachedBalancePaise: newBalance,
        lastActivityAt: new Date(),
        lastPreviewText: preview,
        lastPreviewType: "PAYMENT",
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
      if (approval.saleId) {
        await tx.sale.update({
          where: { id: approval.saleId },
          data: { status: "REJECTED" },
        });
      }
      return { status: "REJECTED", saleId: approval.saleId };
    }

    if (!approval.saleId || !approval.sale) {
      // Direct Udhari chat approval (no Sale record)
      await tx.$executeRaw`SELECT id FROM customer_credit_accounts WHERE "customerId" = ${approval.customerId} AND "vendorId" = ${params.vendorId} FOR UPDATE`;
      await tx.creditTransaction.create({
        data: {
          vendorId: params.vendorId,
          customerId: approval.customerId,
          type: "CREDIT_ISSUANCE",
          amountPaise: approval.amountPaise,
          remainingPaise: approval.amountPaise,
          performedById: params.reviewerUserId,
          notes: approval.notes || "Approved Udhari entry",
        },
      });
      const newBalance = await computeLedgerBalancePaise(tx, params.vendorId, approval.customerId);
      const preview = `₹${(approval.amountPaise / 100).toFixed(0)}${approval.notes ? ` • ${approval.notes}` : ""}`;
      await tx.customerCreditAccount.upsert({
        where: { customerId: approval.customerId },
        update: {
          cachedBalancePaise: newBalance,
          lastActivityAt: new Date(),
          lastPreviewText: preview,
          lastPreviewType: "UDHARI",
        },
        create: {
          vendorId: params.vendorId,
          customerId: approval.customerId,
          cachedBalancePaise: newBalance,
          lastActivityAt: new Date(),
          lastPreviewText: preview,
          lastPreviewType: "UDHARI",
        },
      });
      return { status: "APPROVED", saleId: null };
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

export async function recordDirectUdhariAtomic(
  db: PrismaClient,
  params: {
    vendorId: string;
    customerId: string;
    employeeId: string | null;
    actorUserId: string;
    actorRole: string;
    amountPaise: number;
    idempotencyKey: string;
    notes?: string;
    dueDate?: Date | null;
  }
) {
  if (!Number.isInteger(params.amountPaise) || params.amountPaise <= 0) {
    throw new ServiceError("Udhari amount must be a positive integer (paise)", 400);
  }

  return db.$transaction(async (tx) => {
    const existing = await tx.creditTransaction.findUnique({
      where: {
        vendorId_idempotencyKey: {
          vendorId: params.vendorId,
          idempotencyKey: params.idempotencyKey,
        },
      },
    });
    if (existing) {
      const bal = await computeLedgerBalancePaise(tx, params.vendorId, params.customerId);
      return { transaction: existing, deduplicated: true, pendingApproval: false, balancePaise: bal };
    }

    const vendor = await tx.vendor.findUnique({ where: { id: params.vendorId } });
    if (!vendor || vendor.status === "SUSPENDED") {
      throw new ServiceError("Vendor is not active", 403);
    }

    let requiresApproval = false;
    let approvalReason = "";

    if (params.actorRole !== "VENDOR_ADMIN") {
      if (!params.employeeId) {
        throw new ServiceError("Employee profile required", 403);
      }
      const perm = await tx.creditPermission.findUnique({
        where: { employeeId: params.employeeId },
      });
      if (!perm || !perm.canRecordUdhari) {
        throw new ServiceError("You do not have permission to record Udhari", 403);
      }
      if (
        perm.employeeCreditLimitType !== "NONE_NA" &&
        perm.employeeCreditLimitPaise !== null &&
        params.amountPaise > perm.employeeCreditLimitPaise
      ) {
        requiresApproval = true;
        approvalReason = `Exceeds employee credit limit (${perm.employeeCreditLimitPaise} paise)`;
      }
    }

    await tx.$executeRaw`SELECT id FROM customer_credit_accounts WHERE "customerId" = ${params.customerId} AND "vendorId" = ${params.vendorId} FOR UPDATE`;

    const customer = await tx.customer.findFirst({
      where: { id: params.customerId, vendorId: params.vendorId },
      include: { creditAccount: true },
    });
    if (!customer || customer.status !== "ACTIVE") {
      throw new ServiceError("Customer account is not active for credit", 400);
    }

    const currentBalance = await computeLedgerBalancePaise(tx, params.vendorId, params.customerId);
    const projectedBalance = currentBalance + params.amountPaise;

    if (params.actorRole !== "VENDOR_ADMIN") {
      if (projectedBalance > customer.creditLimitPaise) {
        requiresApproval = true;
        approvalReason = `Projected balance (${projectedBalance}) exceeds customer limit (${customer.creditLimitPaise})`;
      }
      if (vendor.udhariApprovalMode === "EVERY_CREDIT_SALE") {
        requiresApproval = true;
        approvalReason = "Vendor policy requires approval for every credit entry";
      } else if (
        vendor.udhariApprovalMode === "ABOVE_THRESHOLD" &&
        params.amountPaise > vendor.udhariApprovalThreshold
      ) {
        requiresApproval = true;
        approvalReason = `Udhari amount exceeds threshold (${vendor.udhariApprovalThreshold} paise)`;
      }
    }

    if (requiresApproval) {
      const approval = await tx.creditApproval.create({
        data: {
          vendorId: params.vendorId,
          saleId: null,
          customerId: params.customerId,
          requestedById: params.actorUserId,
          amountPaise: params.amountPaise,
          reason: approvalReason,
          notes: params.notes?.trim() || null,
          status: "PENDING",
        },
      });
      await createNotification(tx, {
        vendorId: params.vendorId,
        type: "APPROVAL_REQUEST",
        title: `Udhari Approval Required: ${customer.name}`,
        message: `Employee requested ₹${(params.amountPaise / 100).toFixed(2)} Udhari: ${approvalReason}`,
      });
      return {
        transaction: null,
        approval,
        deduplicated: false,
        pendingApproval: true,
        balancePaise: currentBalance,
      };
    }

    const noteText = params.notes?.trim() || null;
    const transaction = await tx.creditTransaction.create({
      data: {
        vendorId: params.vendorId,
        customerId: params.customerId,
        type: "CREDIT_ISSUANCE",
        amountPaise: params.amountPaise,
        remainingPaise: params.amountPaise,
        dueDate: params.dueDate ?? null,
        performedById: params.actorUserId,
        idempotencyKey: params.idempotencyKey,
        notes: noteText,
      },
    });

    const newBalance = currentBalance + params.amountPaise;
    const preview = `₹${(params.amountPaise / 100).toFixed(0)}${noteText ? ` • ${noteText}` : ""}`;
    await tx.customerCreditAccount.upsert({
      where: { customerId: params.customerId },
      update: {
        cachedBalancePaise: newBalance,
        lastActivityAt: new Date(),
        lastPreviewText: preview,
        lastPreviewType: "UDHARI",
      },
      create: {
        vendorId: params.vendorId,
        customerId: params.customerId,
        cachedBalancePaise: newBalance,
        lastActivityAt: new Date(),
        lastPreviewText: preview,
        lastPreviewType: "UDHARI",
      },
    });

    await createNotification(tx, {
      vendorId: params.vendorId,
      type: "NEW_UDHARI",
      title: `Udhari: ${customer.name}`,
      message: `₹${(params.amountPaise / 100).toFixed(2)}${noteText ? ` (${noteText})` : ""}`,
    });

    return {
      transaction,
      deduplicated: false,
      pendingApproval: false,
      balancePaise: newBalance,
    };
  });
}

export function formatWhatsAppChatTxt(params: {
  vendorName: string;
  customerName: string;
  customerPhone: string;
  outstandingPaise: number;
  transactions: Array<{
    type: string;
    amountPaise: number;
    notes: string | null;
    createdAt: Date;
  }>;
}): string {
  const lines: string[] = [
    `Vendor: ${params.vendorName}`,
    `Customer: ${params.customerName}`,
    `Phone: ${params.customerPhone}`,
    "",
  ];

  for (const t of params.transactions) {
    const d = new Date(t.createdAt);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    const timeStr = d.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }).toUpperCase();
    const label =
      t.type === "CREDIT_ISSUANCE"
        ? "UDHARI"
        : t.type === "REPAYMENT"
        ? "PAYMENT"
        : t.type;
    const amt = `₹${(t.amountPaise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
    const note = t.notes || (label === "PAYMENT" ? "Payment received" : "Udhari");
    lines.push(`${dd}-${mm}-${yyyy} ${timeStr} | ${label} | ${amt} | ${note}`);
  }

  const outAmt = `₹${(params.outstandingPaise / 100).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}`;
  lines.push("");
  lines.push(`Outstanding Balance: ${outAmt}`);
  return lines.join("\n");
}
