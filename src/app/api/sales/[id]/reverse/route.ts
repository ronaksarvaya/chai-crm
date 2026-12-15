import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { reverseSaleAtomic } from "@/lib/services/sales.service";
import { logAudit } from "@/lib/services/audit.service";

const reverseSchema = z.object({
  reason: z.string().min(3).max(300),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const { id } = await context.params;
    const body = await req.json();
    const input = reverseSchema.parse(body);

    const sale = await prisma.sale.findFirst({
      where: { id, vendorId: ctx.vendor.id },
      include: { employee: true },
    });
    if (!sale) {
      throw new ServiceError("Sale not found", 404);
    }

    const reversal = await reverseSaleAtomic(prisma, {
      vendorId: ctx.vendor.id,
      saleId: id,
      reason: input.reason,
      requestedById: sale.employee.userId,
      approvedById: ctx.user.id,
    });

    await logAudit(prisma, {
      vendorId: ctx.vendor.id,
      actorUserId: ctx.user.id,
      actorRole: ctx.membershipRole,
      action: "SALE_REVERSED",
      entityType: "Sale",
      entityId: id,
      metadata: { reason: input.reason },
    });

    return NextResponse.json({ reversal });
  } catch (err) {
    return handleApiError(err);
  }
}
