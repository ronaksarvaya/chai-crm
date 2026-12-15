import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { createNotification } from "@/lib/services/notifications.service";

const disputeSchema = z.object({
  claimedAmountPaise: z.number().int().positive(),
  claimedDate: z.string().datetime(),
  paymentMethod: z.enum(["CASH", "UPI", "OTHER"]).default("CASH"),
  customerStatement: z.string().min(5).max(500),
  paymentId: z.string().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const customer = await prisma.customer.findUnique({
      where: { selfServiceToken: token },
      include: {
        vendor: { select: { id: true, businessName: true, phone: true } },
        creditAccount: { select: { cachedBalancePaise: true } },
        creditTransactions: { orderBy: { createdAt: "desc" }, take: 50 },
        payments: {
          include: {
            employee: { select: { displayName: true } },
            verification: { select: { status: true, method: true, verifiedAt: true } },
          },
          orderBy: { createdAt: "desc" },
          take: 30,
        },
        disputes: { orderBy: { createdAt: "desc" }, take: 20 },
      },
    });

    if (!customer) {
      throw new ServiceError("Invalid or expired customer link", 404);
    }

    return NextResponse.json({
      vendor: customer.vendor,
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        creditLimitPaise: customer.creditLimitPaise,
        outstandingPaise: customer.creditAccount?.cachedBalancePaise ?? 0,
      },
      creditTransactions: customer.creditTransactions,
      payments: customer.payments,
      disputes: customer.disputes,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token } = await context.params;
    const customer = await prisma.customer.findUnique({
      where: { selfServiceToken: token },
    });
    if (!customer) {
      throw new ServiceError("Invalid or expired customer link", 404);
    }

    const body = await req.json();
    const input = disputeSchema.parse(body);

    const dispute = await prisma.$transaction(async (tx) => {
      const created = await tx.creditDispute.create({
        data: {
          vendorId: customer.vendorId,
          customerId: customer.id,
          paymentId: input.paymentId ?? null,
          claimedAmountPaise: input.claimedAmountPaise,
          claimedDate: new Date(input.claimedDate),
          paymentMethod: input.paymentMethod,
          customerStatement: input.customerStatement.trim(),
          status: "OPEN",
        },
      });

      await createNotification(tx, {
        vendorId: customer.vendorId,
        type: "PAYMENT_DISPUTE",
        title: `Payment dispute from ${customer.name}`,
        message: `Claimed ₹${(input.claimedAmountPaise / 100).toFixed(2)} (${input.paymentMethod}): ${input.customerStatement}`,
      });

      return created;
    });

    return NextResponse.json({ dispute }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
