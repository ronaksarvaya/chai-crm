import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { generateSecureToken, requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";
import { normalizeIndianPhone } from "@/lib/format";

const createCustomerSchema = z.object({
  name: z.string().min(2).max(100),
  phone: z.string().min(10).max(15),
  address: z.string().max(300).optional(),
  creditLimitPaise: z.number().int().nonnegative().default(50000),
});

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    if (
      ctx.membershipRole !== "VENDOR_ADMIN" &&
      !ctx.employee?.creditPermission?.canViewCustomerBalances &&
      !ctx.employee?.creditPermission?.canRecordUdhari &&
      !ctx.employee?.creditPermission?.canCollectRepayments
    ) {
      throw new ServiceError("You do not have permission to view customers", 403);
    }

    const q = req.nextUrl.searchParams.get("q")?.trim();
    const customers = await prisma.customer.findMany({
      where: {
        vendorId: ctx.vendor.id,
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { phone: { contains: q } },
              ],
            }
          : {}),
      },
      include: {
        creditAccount: { select: { cachedBalancePaise: true } },
      },
      orderBy: { name: "asc" },
      take: 200,
    });

    return NextResponse.json({ customers });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    if (
      ctx.membershipRole !== "VENDOR_ADMIN" &&
      !ctx.employee?.creditPermission?.canCreateCustomers
    ) {
      throw new ServiceError("You do not have permission to create customers", 403);
    }

    const body = await req.json();
    const input = createCustomerSchema.parse(body);

    const normalizedPhone = normalizeIndianPhone(input.phone);

    const dup = await prisma.customer.findUnique({
      where: { vendorId_phone: { vendorId: ctx.vendor.id, phone: normalizedPhone } },
    });
    if (dup) {
      throw new ServiceError("A customer with this phone number already exists", 409);
    }

    const customer = await prisma.$transaction(async (tx) => {
      const created = await tx.customer.create({
        data: {
          vendorId: ctx.vendor.id,
          name: input.name.trim(),
          phone: normalizedPhone,
          address: input.address?.trim() || null,
          creditLimitPaise: input.creditLimitPaise,
          selfServiceToken: generateSecureToken(16),
          createdById: ctx.user.id,
        },
      });

      await tx.customerCreditAccount.create({
        data: {
          vendorId: ctx.vendor.id,
          customerId: created.id,
          cachedBalancePaise: 0,
        },
      });

      return created;
    });

    return NextResponse.json({ customer }, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
