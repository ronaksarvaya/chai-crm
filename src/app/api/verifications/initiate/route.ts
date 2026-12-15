import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { initiatePaymentVerification } from "@/lib/services/verification.service";

const initiateSchema = z.object({
  paymentId: z.string().min(1),
  method: z.enum(["OTP", "CUSTOMER_QR", "SECURE_LINK", "VENDOR_PIN", "PRINTED_RECEIPT"]),
});

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const body = await req.json();
    const input = initiateSchema.parse(body);

    const verification = await initiatePaymentVerification(prisma, {
      vendorId: ctx.vendor.id,
      paymentId: input.paymentId,
      method: input.method,
    });

    return NextResponse.json(verification, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
