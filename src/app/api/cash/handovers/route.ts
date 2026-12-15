import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { confirmCashHandoverAtomic, initiateCashHandoverAtomic } from "@/lib/services/cash.service";

const handoverActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("INITIATE"),
    amountPaise: z.number().int().positive(),
    receiverEmployeeId: z.string().nullable().optional(),
    reference: z.string().max(120).optional(),
    evidenceNote: z.string().max(300).optional(),
  }),
  z.object({
    action: z.literal("CONFIRM"),
    handoverId: z.string().min(1),
    confirmed: z.boolean(),
    notes: z.string().max(300).optional(),
  }),
]);

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";

    const handovers = await prisma.cashHandover.findMany({
      where: {
        vendorId: ctx.vendor.id,
        ...(isAdmin
          ? {}
          : {
              OR: [
                { senderEmployeeId: ctx.employee?.id },
                { receiverEmployeeId: ctx.employee?.id },
              ],
            }),
      },
      include: {
        sender: { select: { id: true, displayName: true } },
        receiverEmployee: { select: { id: true, displayName: true } },
        confirmation: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ handovers });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const body = await req.json();
    const input = handoverActionSchema.parse(body);

    if (input.action === "INITIATE") {
      if (!ctx.employee) {
        throw new ServiceError("Employee profile required", 403);
      }
      const handover = await initiateCashHandoverAtomic(prisma, {
        vendorId: ctx.vendor.id,
        senderEmployeeId: ctx.employee.id,
        receiverEmployeeId: input.receiverEmployeeId ?? null,
        amountPaise: input.amountPaise,
        reference: input.reference,
        evidenceNote: input.evidenceNote,
      });
      return NextResponse.json({ handover }, { status: 201 });
    }

    // Confirming handover: vendor admin or designated receiver
    const handover = await prisma.cashHandover.findFirst({
      where: { id: input.handoverId, vendorId: ctx.vendor.id },
    });
    if (!handover) {
      throw new ServiceError("Handover not found", 404);
    }
    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";
    const isReceiver = ctx.employee && handover.receiverEmployeeId === ctx.employee.id;
    if (!isAdmin && !isReceiver) {
      throw new ServiceError("Only the vendor admin or designated receiver can confirm handover", 403);
    }

    const updated = await confirmCashHandoverAtomic(prisma, {
      vendorId: ctx.vendor.id,
      handoverId: input.handoverId,
      confirmedByUserId: ctx.user.id,
      confirmed: input.confirmed,
      notes: input.notes,
    });

    return NextResponse.json({ handover: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
