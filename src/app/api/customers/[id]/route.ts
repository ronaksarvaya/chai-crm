import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { computeLedgerBalancePaise } from "@/lib/services/udhari.service";

const updateCustomerSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  address: z.string().max(300).nullable().optional(),
  creditLimitPaise: z.number().int().nonnegative().optional(),
  status: z.enum(["ACTIVE", "INACTIVE", "BLOCKED"]).optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireVendorContext();
    const { id } = await context.params;

    const customer = await prisma.customer.findFirst({
      where: { id, vendorId: ctx.vendor.id },
      include: {
        creditAccount: true,
        creditTransactions: { orderBy: { createdAt: "desc" }, take: 100 },
        payments: {
          include: {
            employee: { select: { id: true, displayName: true } },
            verification: true,
            allocations: true,
          },
          orderBy: { createdAt: "desc" },
          take: 50,
        },
        disputes: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!customer) {
      throw new ServiceError("Customer not found", 404);
    }

    const ledgerBalancePaise = await computeLedgerBalancePaise(prisma, ctx.vendor.id, customer.id);

    return NextResponse.json({
      customer,
      ledgerBalancePaise,
      cachedBalancePaise: customer.creditAccount?.cachedBalancePaise ?? 0,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await requireVendorContext();
    const { id } = await context.params;
    const body = await req.json();
    const input = updateCustomerSchema.parse(body);

    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";
    if (!isAdmin && !ctx.employee?.creditPermission?.canEditCustomerDetails) {
      throw new ServiceError("You do not have permission to edit customer details", 403);
    }
    if (!isAdmin && (input.creditLimitPaise !== undefined || input.status !== undefined)) {
      throw new ServiceError("Only Vendor Admin can change credit limit or account status", 403);
    }

    const existing = await prisma.customer.findFirst({
      where: { id, vendorId: ctx.vendor.id },
    });
    if (!existing) {
      throw new ServiceError("Customer not found", 404);
    }

    const customer = await prisma.customer.update({
      where: { id: existing.id },
      data: {
        name: input.name?.trim(),
        address: input.address === undefined ? undefined : input.address?.trim() || null,
        creditLimitPaise: input.creditLimitPaise,
        status: input.status,
      },
    });

    return NextResponse.json({ customer });
  } catch (err) {
    return handleApiError(err);
  }
}
