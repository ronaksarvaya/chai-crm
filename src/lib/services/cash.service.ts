import type { PrismaClient } from "@prisma/client";
import { ServiceError } from "../api-utils";
import { createNotification } from "./notifications.service";

export async function recordCashClosingAtomic(
  db: PrismaClient,
  params: {
    vendorId: string;
    employeeId: string;
    shiftId?: string | null;
    declaredPaise: number;
    explanation?: string;
  }
) {
  if (!Number.isInteger(params.declaredPaise) || params.declaredPaise < 0) {
    throw new ServiceError("Declared cash must be a non-negative integer (paise)", 400);
  }

  return db.$transaction(async (tx) => {
    const cashAccount = await tx.cashAccount.findUnique({
      where: { employeeId: params.employeeId },
    });

    const expectedPaise = cashAccount?.cachedBalancePaise ?? 0;
    const differencePaise = params.declaredPaise - expectedPaise;

    if (differencePaise !== 0 && (!params.explanation || params.explanation.trim().length < 3)) {
      throw new ServiceError("Explanation is required when declared cash differs from expected cash", 400);
    }

    const closing = await tx.cashClosing.create({
      data: {
        vendorId: params.vendorId,
        employeeId: params.employeeId,
        shiftId: params.shiftId ?? null,
        expectedPaise,
        declaredPaise: params.declaredPaise,
        differencePaise,
        explanation: params.explanation?.trim() || null,
        reviewStatus: differencePaise === 0 ? "MATCHED" : "DISCREPANCY_FLAGGED",
      },
    });

    if (differencePaise !== 0) {
      await createNotification(tx, {
        vendorId: params.vendorId,
        type: "CASH_DISCREPANCY",
        title: "Shift Cash Discrepancy Flagged",
        message: `Expected ₹${(expectedPaise / 100).toFixed(2)}, declared ₹${(params.declaredPaise / 100).toFixed(2)} (diff ₹${(differencePaise / 100).toFixed(2)}).`,
      });
    }

    return closing;
  });
}

export async function initiateCashHandoverAtomic(
  db: PrismaClient,
  params: {
    vendorId: string;
    senderEmployeeId: string;
    receiverEmployeeId?: string | null;
    receiverUserId?: string | null;
    amountPaise: number;
    reference?: string;
    evidenceNote?: string;
  }
) {
  if (!Number.isInteger(params.amountPaise) || params.amountPaise <= 0) {
    throw new ServiceError("Handover amount must be positive (paise)", 400);
  }

  return db.$transaction(async (tx) => {
    const handover = await tx.cashHandover.create({
      data: {
        vendorId: params.vendorId,
        senderEmployeeId: params.senderEmployeeId,
        receiverEmployeeId: params.receiverEmployeeId ?? null,
        receiverUserId: params.receiverUserId ?? null,
        amountPaise: params.amountPaise,
        reference: params.reference ?? null,
        evidenceNote: params.evidenceNote ?? null,
        status: "PENDING_CONFIRMATION",
      },
    });

    await createNotification(tx, {
      vendorId: params.vendorId,
      type: "CASH_HANDOVER_REQUEST",
      title: "Cash Handover Pending Confirmation",
      message: `Employee initiated handover of ₹${(params.amountPaise / 100).toFixed(2)}. Receiver confirmation required.`,
    });

    return handover;
  });
}

export async function confirmCashHandoverAtomic(
  db: PrismaClient,
  params: {
    vendorId: string;
    handoverId: string;
    confirmedByUserId: string;
    confirmed: boolean;
    notes?: string;
  }
) {
  return db.$transaction(async (tx) => {
    const handover = await tx.cashHandover.findFirst({
      where: { id: params.handoverId, vendorId: params.vendorId },
      include: { confirmation: true },
    });

    if (!handover) {
      throw new ServiceError("Handover not found", 404);
    }
    if (handover.status !== "PENDING_CONFIRMATION" || handover.confirmation) {
      throw new ServiceError("Handover already processed", 400);
    }

    await tx.cashHandoverConfirmation.create({
      data: {
        handoverId: handover.id,
        confirmedById: params.confirmedByUserId,
        confirmed: params.confirmed,
        notes: params.notes ?? null,
      },
    });

    if (!params.confirmed) {
      return tx.cashHandover.update({
        where: { id: handover.id },
        data: { status: "REJECTED" },
      });
    }

    // Transfer custody from sender's cash account to receiver/main register
    const senderAccount = await tx.cashAccount.findUnique({
      where: { employeeId: handover.senderEmployeeId },
    });
    if (senderAccount) {
      await tx.cashMovement.create({
        data: {
          vendorId: params.vendorId,
          cashAccountId: senderAccount.id,
          type: "HANDOVER_OUT",
          amountPaise: -handover.amountPaise,
          sourceType: "CASH_HANDOVER",
          sourceId: handover.id,
          performedById: params.confirmedByUserId,
          notes: `Cash handover confirmed (${handover.id})`,
        },
      });
      await tx.cashAccount.update({
        where: { id: senderAccount.id },
        data: { cachedBalancePaise: { decrement: handover.amountPaise } },
      });
    }

    let receiverAccount = handover.receiverEmployeeId
      ? await tx.cashAccount.findUnique({ where: { employeeId: handover.receiverEmployeeId } })
      : await tx.cashAccount.findFirst({ where: { vendorId: params.vendorId, employeeId: null } });

    if (!receiverAccount) {
      receiverAccount = await tx.cashAccount.create({
        data: {
          vendorId: params.vendorId,
          employeeId: null,
          label: "Shop Main Register",
        },
      });
    }

    await tx.cashMovement.create({
      data: {
        vendorId: params.vendorId,
        cashAccountId: receiverAccount.id,
        type: "HANDOVER_IN",
        amountPaise: handover.amountPaise,
        sourceType: "CASH_HANDOVER",
        sourceId: handover.id,
        performedById: params.confirmedByUserId,
        notes: `Cash handover received (${handover.id})`,
      },
    });
    await tx.cashAccount.update({
      where: { id: receiverAccount.id },
      data: { cachedBalancePaise: { increment: handover.amountPaise } },
    });

    return tx.cashHandover.update({
      where: { id: handover.id },
      data: { status: "CONFIRMED" },
    });
  });
}
