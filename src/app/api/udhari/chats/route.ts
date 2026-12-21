import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";
    const perms = ctx.employee?.creditPermission;

    if (
      !isAdmin &&
      !perms?.canViewCustomerBalances &&
      !perms?.canRecordUdhari &&
      !perms?.canCollectRepayments
    ) {
      throw new ServiceError("You do not have permission to view Udhari chats", 403);
    }

    const q = req.nextUrl.searchParams.get("q")?.trim();

    const customers = await prisma.customer.findMany({
      where: {
        vendorId: ctx.vendor.id,
        status: "ACTIVE",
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
        creditAccount: {
          select: {
            cachedBalancePaise: true,
            lastActivityAt: true,
            lastPreviewText: true,
            lastPreviewType: true,
          },
        },
      },
    });

    const chats = customers
      .map((c) => ({
        id: c.id,
        name: c.name,
        phone: c.phone,
        creditLimitPaise: c.creditLimitPaise,
        selfServiceToken: c.selfServiceToken,
        outstandingPaise: c.creditAccount?.cachedBalancePaise ?? 0,
        lastActivityAt: c.creditAccount?.lastActivityAt ?? c.createdAt,
        lastPreviewText: c.creditAccount?.lastPreviewText ?? "No transactions yet",
        lastPreviewType: c.creditAccount?.lastPreviewType ?? null,
      }))
      .sort((a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime());

    return NextResponse.json({
      chats,
      udhariInterfaceMode: ctx.vendor.udhariInterfaceMode,
      vendorName: ctx.vendor.businessName,
      permissions: isAdmin
        ? {
            canRecordUdhari: true,
            canCreateCustomers: true,
            canCollectRepayments: true,
            canViewCustomerBalances: true,
          }
        : {
            canRecordUdhari: Boolean(perms?.canRecordUdhari),
            canCreateCustomers: Boolean(perms?.canCreateCustomers),
            canCollectRepayments: Boolean(perms?.canCollectRepayments),
            canViewCustomerBalances: Boolean(perms?.canViewCustomerBalances),
          },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
