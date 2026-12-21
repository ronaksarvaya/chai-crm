import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import {
  collectRepaymentAtomic,
  computeLedgerBalancePaise,
  recordDirectUdhariAtomic,
} from "@/lib/services/udhari.service";
import { initiatePaymentVerification } from "@/lib/services/verification.service";

const chatActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("UDHARI"),
    amountPaise: z.number().int().positive(),
    notes: z.string().max(240).optional(),
    idempotencyKey: z.string().min(8).max(120),
  }),
  z.object({
    action: z.literal("PAYMENT"),
    amountPaise: z.number().int().positive(),
    method: z.enum(["CASH", "UPI", "OTHER"]).default("CASH"),
    notes: z.string().max(240).optional(),
    verificationMethod: z
      .enum(["NONE", "OTP", "CUSTOMER_QR", "SECURE_LINK", "VENDOR_PIN", "PRINTED_RECEIPT"])
      .default("NONE"),
  }),
]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ customerId: string }> }
) {
  try {
    const ctx = await requireVendorContext();
    const { customerId } = await context.params;
    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";
    const perms = ctx.employee?.creditPermission;

    if (
      !isAdmin &&
      !perms?.canViewCustomerBalances &&
      !perms?.canRecordUdhari &&
      !perms?.canCollectRepayments
    ) {
      throw new ServiceError("You do not have permission to view this customer chat", 403);
    }

    const customer = await prisma.customer.findFirst({
      where: { id: customerId, vendorId: ctx.vendor.id },
      include: { creditAccount: true },
    });
    if (!customer) {
      throw new ServiceError("Customer not found", 404);
    }

    const [transactions, payments, balancePaise] = await Promise.all([
      prisma.creditTransaction.findMany({
        where: { vendorId: ctx.vendor.id, customerId: customer.id },
        orderBy: { createdAt: "asc" },
        take: 500,
      }),
      prisma.customerPayment.findMany({
        where: { vendorId: ctx.vendor.id, customerId: customer.id },
        include: { verification: { select: { status: true, method: true } } },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      computeLedgerBalancePaise(prisma, ctx.vendor.id, customer.id),
    ]);

    const paymentMap = new Map(payments.map((p) => [p.id, p]));

    // Daily & Monthly summaries
    const now = new Date();
    const todayKey = now.toISOString().slice(0, 10);
    const monthKey = now.toISOString().slice(0, 7);

    let todayUdhariPaise = 0;
    let todayPaymentPaise = 0;
    let monthUdhariPaise = 0;
    let monthPaymentPaise = 0;

    const enriched = transactions.map((t) => {
      const iso = t.createdAt.toISOString();
      const isCredit = t.type === "CREDIT_ISSUANCE";
      const isPayment = t.type === "REPAYMENT";
      if (iso.startsWith(todayKey)) {
        if (isCredit) todayUdhariPaise += t.amountPaise;
        if (isPayment) todayPaymentPaise += t.amountPaise;
      }
      if (iso.startsWith(monthKey)) {
        if (isCredit) monthUdhariPaise += t.amountPaise;
        if (isPayment) monthPaymentPaise += t.amountPaise;
      }
      const pay = t.sourcePaymentId ? paymentMap.get(t.sourcePaymentId) : null;
      return {
        id: t.id,
        type: t.type,
        amountPaise: t.amountPaise,
        notes: t.notes,
        createdAt: t.createdAt,
        paymentMethod: pay?.method ?? null,
        receiptNumber: pay?.receiptNumber ?? null,
        verificationStatus: pay?.verificationStatus ?? null,
      };
    });

    return NextResponse.json({
      vendorName: ctx.vendor.businessName,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        creditLimitPaise: customer.creditLimitPaise,
        selfServiceToken: customer.selfServiceToken,
      },
      outstandingPaise: balancePaise,
      summaries: {
        todayUdhariPaise,
        todayPaymentPaise,
        monthUdhariPaise,
        monthPaymentPaise,
      },
      transactions: enriched,
      permissions: isAdmin
        ? { canRecordUdhari: true, canCollectRepayments: true }
        : {
            canRecordUdhari: Boolean(perms?.canRecordUdhari),
            canCollectRepayments: Boolean(perms?.canCollectRepayments),
          },
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ customerId: string }> }
) {
  try {
    const ctx = await requireVendorContext();
    const { customerId } = await context.params;
    const body = await req.json();
    const input = chatActionSchema.parse(body);

    if (input.action === "UDHARI") {
      const result = await recordDirectUdhariAtomic(prisma, {
        vendorId: ctx.vendor.id,
        customerId,
        employeeId: ctx.employee?.id ?? null,
        actorUserId: ctx.user.id,
        actorRole: ctx.membershipRole,
        amountPaise: input.amountPaise,
        idempotencyKey: input.idempotencyKey,
        notes: input.notes,
      });
      return NextResponse.json(result, { status: result.deduplicated ? 200 : 201 });
    }

    const repayResult = await collectRepaymentAtomic(prisma, {
      vendorId: ctx.vendor.id,
      customerId,
      collectedByEmployeeId: ctx.employee?.id ?? null,
      collectedByUserId: ctx.user.id,
      actorRole: ctx.membershipRole,
      amountPaise: input.amountPaise,
      method: input.method,
      notes: input.notes,
      verificationMethod: input.verificationMethod,
    });

    let verification = null;
    if (input.verificationMethod !== "NONE") {
      verification = await initiatePaymentVerification(prisma, {
        vendorId: ctx.vendor.id,
        paymentId: repayResult.payment.id,
        method: input.verificationMethod,
      });
    }

    return NextResponse.json({ ...repayResult, verification }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
