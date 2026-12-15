import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { logAudit } from "@/lib/services/audit.service";

const resolveSchema = z.object({
  disputeId: z.string().min(1),
  status: z.enum(["UNDER_REVIEW", "RESOLVED_VALID", "RESOLVED_REJECTED"]),
  resolution: z.string().min(3).max(500),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const disputes = await prisma.creditDispute.findMany({
      where: { vendorId: ctx.vendor.id },
      include: { customer: { select: { id: true, name: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ disputes });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = resolveSchema.parse(body);

    const dispute = await prisma.creditDispute.findFirst({
      where: { id: input.disputeId, vendorId: ctx.vendor.id },
    });
    if (!dispute) {
      throw new ServiceError("Dispute not found", 404);
    }

    const updated = await prisma.$transaction(async (tx) => {
      const res = await tx.creditDispute.update({
        where: { id: dispute.id },
        data: {
          status: input.status,
          resolution: input.resolution,
          reviewerId: ctx.user.id,
          reviewedAt: new Date(),
        },
      });

      await logAudit(tx, {
        vendorId: ctx.vendor.id,
        actorUserId: ctx.user.id,
        actorRole: ctx.membershipRole,
        action: "DISPUTE_REVIEWED",
        entityType: "CreditDispute",
        entityId: dispute.id,
        metadata: { status: input.status, resolution: input.resolution },
      });

      return res;
    });

    return NextResponse.json({ dispute: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
