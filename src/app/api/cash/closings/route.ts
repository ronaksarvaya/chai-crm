import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { recordCashClosingAtomic } from "@/lib/services/cash.service";

const closingSchema = z.object({
  declaredPaise: z.number().int().nonnegative(),
  shiftId: z.string().nullable().optional(),
  explanation: z.string().max(300).optional(),
});

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";

    const closings = await prisma.cashClosing.findMany({
      where: {
        vendorId: ctx.vendor.id,
        ...(isAdmin ? {} : { employeeId: ctx.employee?.id }),
      },
      include: { employee: { select: { id: true, displayName: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ closings });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    if (!ctx.employee) {
      throw new ServiceError("Employee profile required", 403);
    }
    const body = await req.json();
    const input = closingSchema.parse(body);

    const closing = await recordCashClosingAtomic(prisma, {
      vendorId: ctx.vendor.id,
      employeeId: ctx.employee.id,
      shiftId: input.shiftId ?? null,
      declaredPaise: input.declaredPaise,
      explanation: input.explanation,
    });

    return NextResponse.json({ closing }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
