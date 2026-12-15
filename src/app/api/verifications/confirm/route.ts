import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { handleApiError } from "@/lib/api-utils";
import { confirmPaymentVerification } from "@/lib/services/verification.service";

const confirmSchema = z.object({
  paymentId: z.string().optional(),
  otp: z.string().optional(),
  confirmToken: z.string().optional(),
  vendorPin: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = confirmSchema.parse(body);

    const result = await confirmPaymentVerification(prisma, {
      paymentId: input.paymentId,
      otp: input.otp,
      confirmToken: input.confirmToken,
      vendorPin: input.vendorPin,
      deviceMetadata: req.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
