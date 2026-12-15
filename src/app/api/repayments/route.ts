import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { collectRepaymentAtomic } from "@/lib/services/udhari.service";
import { initiatePaymentVerification } from "@/lib/services/verification.service";

const repaymentSchema = z.object({
  customerId: z.string().min(1),
  amountPaise: z.number().int().positive(),
  method: z.enum(["CASH", "UPI", "OTHER"]),
  notes: z.string().max(300).optional(),
  verificationMethod: z
    .enum(["NONE", "OTP", "CUSTOMER_QR", "SECURE_LINK", "VENDOR_PIN", "PRINTED_RECEIPT"])
    .optional(),
  manualAllocations: z
    .array(
      z.object({
        creditTransactionId: z.string().min(1),
        amountPaise: z.number().int().positive(),
      })
    )
    .optional(),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const payments = await prisma.customerPayment.findMany({
      where: { vendorId: ctx.vendor.id },
      include: {
        customer: { select: { id: true, name: true, phone: true } },
        employee: { select: { id: true, displayName: true } },
        verification: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });
    return NextResponse.json({ payments });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const body = await req.json();
    const input = repaymentSchema.parse(body);

    const result = await collectRepaymentAtomic(prisma, {
      vendorId: ctx.vendor.id,
      customerId: input.customerId,
      collectedByEmployeeId: ctx.employee?.id ?? null,
      collectedByUserId: ctx.user.id,
      actorRole: ctx.membershipRole,
      amountPaise: input.amountPaise,
      method: input.method,
      notes: input.notes,
      verificationMethod: input.verificationMethod,
      manualAllocations: input.manualAllocations,
    });

    let verification = null;
    if (input.verificationMethod && input.verificationMethod !== "NONE") {
      verification = await initiatePaymentVerification(prisma, {
        vendorId: ctx.vendor.id,
        paymentId: result.payment.id,
        method: input.verificationMethod,
      });
    }

    return NextResponse.json({ ...result, verification }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
