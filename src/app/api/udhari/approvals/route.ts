import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { reviewCreditApprovalAtomic } from "@/lib/services/udhari.service";

const reviewSchema = z.object({
  approvalId: z.string().min(1),
  decision: z.enum(["APPROVED", "REJECTED"]),
  reviewNote: z.string().max(300).optional(),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const approvals = await prisma.creditApproval.findMany({
      where: { vendorId: ctx.vendor.id },
      include: {
        sale: {
          include: {
            employee: { select: { displayName: true } },
            customer: { select: { name: true, phone: true } },
            items: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return NextResponse.json({ approvals });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = reviewSchema.parse(body);

    const result = await reviewCreditApprovalAtomic(prisma, {
      vendorId: ctx.vendor.id,
      approvalId: input.approvalId,
      reviewerUserId: ctx.user.id,
      decision: input.decision,
      reviewNote: input.reviewNote,
    });

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err);
  }
}
