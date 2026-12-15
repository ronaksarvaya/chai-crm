import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { createSaleAtomic } from "@/lib/services/sales.service";

const createSaleSchema = z.object({
  idempotencyKey: z.string().min(8).max(120),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  payments: z
    .array(
      z.object({
        method: z.enum(["CASH", "UPI", "UDHARI", "OTHER"]),
        amountPaise: z.number().int().positive(),
        reference: z.string().max(120).optional(),
      })
    )
    .min(1),
  customerId: z.string().nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  clientCreatedAt: z.string().datetime().nullable().optional(),
  isOfflineSync: z.boolean().optional(),
  notes: z.string().max(300).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const { searchParams } = req.nextUrl;
    const employeeId = searchParams.get("employeeId");
    const dateFrom = searchParams.get("dateFrom");
    const dateTo = searchParams.get("dateTo");
    const limit = Math.min(Number(searchParams.get("limit") ?? 100), 500);

    // Employees only see their own sales unless VENDOR_ADMIN
    const scopedEmployeeId =
      ctx.membershipRole === "VENDOR_ADMIN"
        ? employeeId || undefined
        : ctx.employee?.id;

    const sales = await prisma.sale.findMany({
      where: {
        vendorId: ctx.vendor.id,
        ...(scopedEmployeeId ? { employeeId: scopedEmployeeId } : {}),
        ...(dateFrom || dateTo
          ? {
              serverCreatedAt: {
                ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
                ...(dateTo ? { lte: new Date(dateTo) } : {}),
              },
            }
          : {}),
      },
      include: {
        employee: { select: { id: true, displayName: true } },
        customer: { select: { id: true, name: true, phone: true } },
        items: true,
        payments: true,
        reversal: true,
      },
      orderBy: { serverCreatedAt: "desc" },
      take: limit,
    });

    return NextResponse.json({ sales });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    if (!ctx.employee) {
      throw new ServiceError("Employee operational profile required to record sales", 403);
    }
    const body = await req.json();
    const input = createSaleSchema.parse(body);

    const result = await createSaleAtomic(prisma, {
      vendorId: ctx.vendor.id,
      employeeId: ctx.employee.id,
      actorUserId: ctx.user.id,
      actorRole: ctx.membershipRole,
      idempotencyKey: input.idempotencyKey,
      items: input.items,
      payments: input.payments,
      customerId: input.customerId ?? null,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      clientCreatedAt: input.clientCreatedAt ? new Date(input.clientCreatedAt) : null,
      isOfflineSync: input.isOfflineSync ?? false,
      notes: input.notes ?? null,
    });

    return NextResponse.json(result, { status: result.deduplicated ? 200 : 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
