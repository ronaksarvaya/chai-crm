import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";

const movementSchema = z.object({
  employeeId: z.string().nullable().optional(),
  type: z.enum(["OPENING_FLOAT", "OTHER_RECEIPT", "APPROVED_EXPENSE", "AUTHORISED_WITHDRAWAL"]),
  amountPaise: z.number().int().positive(),
  notes: z.string().min(2).max(300),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";

    const accounts = await prisma.cashAccount.findMany({
      where: {
        vendorId: ctx.vendor.id,
        ...(isAdmin ? {} : { employeeId: ctx.employee?.id }),
      },
      include: {
        employee: { select: { id: true, displayName: true } },
      },
      orderBy: { label: "asc" },
    });

    const movements = await prisma.cashMovement.findMany({
      where: {
        vendorId: ctx.vendor.id,
        ...(isAdmin ? {} : { cashAccountId: { in: accounts.map((a) => a.id) } }),
      },
      include: { cashAccount: { select: { label: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ accounts, movements });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext({ adminOnly: true });
    const body = await req.json();
    const input = movementSchema.parse(body);

    const account = await prisma.cashAccount.findFirst({
      where: {
        vendorId: ctx.vendor.id,
        employeeId: input.employeeId ?? null,
      },
    });
    if (!account) {
      throw new ServiceError("Cash account not found", 404);
    }

    const signedDelta =
      input.type === "APPROVED_EXPENSE" || input.type === "AUTHORISED_WITHDRAWAL"
        ? -input.amountPaise
        : input.amountPaise;

    const movement = await prisma.$transaction(async (tx) => {
      const mov = await tx.cashMovement.create({
        data: {
          vendorId: ctx.vendor.id,
          cashAccountId: account.id,
          type: input.type,
          amountPaise: signedDelta,
          sourceType: "MANUAL",
          performedById: ctx.user.id,
          notes: input.notes,
        },
      });
      await tx.cashAccount.update({
        where: { id: account.id },
        data: { cachedBalancePaise: { increment: signedDelta } },
      });
      return mov;
    });

    return NextResponse.json({ movement }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
