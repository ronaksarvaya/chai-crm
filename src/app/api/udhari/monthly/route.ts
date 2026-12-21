import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError, ServiceError } from "@/lib/api-utils";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireVendorContext();
    const isAdmin = ctx.membershipRole === "VENDOR_ADMIN";
    if (!isAdmin && !ctx.employee?.creditPermission?.canViewCustomerBalances) {
      throw new ServiceError("You do not have permission to view monthly Khata", 403);
    }

    const monthParam = req.nextUrl.searchParams.get("month") || new Date().toISOString().slice(0, 7);
    const [yearStr, monthStr] = monthParam.split("-");
    const year = Number(yearStr);
    const month = Number(monthStr);
    if (!year || !month || month < 1 || month > 12) {
      throw new ServiceError("Invalid month format. Expected YYYY-MM", 400);
    }

    const monthStart = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
    const nextMonthStart = new Date(Date.UTC(year, month, 1, 0, 0, 0));

    const customers = await prisma.customer.findMany({
      where: { vendorId: ctx.vendor.id },
      select: { id: true, name: true, phone: true },
      orderBy: { name: "asc" },
    });

    const aggRows = await prisma.$queryRaw<
      Array<{
        customerId: string;
        openingPaise: bigint | number | null;
        udhariPaise: bigint | number | null;
        paymentsPaise: bigint | number | null;
        otherNetPaise: bigint | number | null;
      }>
    >`
      SELECT
        "customerId",
        COALESCE(SUM(CASE WHEN "createdAt" < ${monthStart} THEN
          CASE
            WHEN "type" IN ('CREDIT_ISSUANCE', 'REPAYMENT_REVERSAL', 'ADJUSTMENT') THEN "amountPaise"
            WHEN "type" IN ('REPAYMENT', 'CREDIT_REVERSAL', 'WRITE_OFF') THEN -"amountPaise"
            ELSE 0
          END
        ELSE 0 END), 0) AS "openingPaise",
        COALESCE(SUM(CASE WHEN "createdAt" >= ${monthStart} AND "createdAt" < ${nextMonthStart} AND "type" = 'CREDIT_ISSUANCE' THEN "amountPaise" ELSE 0 END), 0) AS "udhariPaise",
        COALESCE(SUM(CASE WHEN "createdAt" >= ${monthStart} AND "createdAt" < ${nextMonthStart} AND "type" = 'REPAYMENT' THEN "amountPaise" ELSE 0 END), 0) AS "paymentsPaise",
        COALESCE(SUM(CASE WHEN "createdAt" >= ${monthStart} AND "createdAt" < ${nextMonthStart} THEN
          CASE
            WHEN "type" IN ('REPAYMENT_REVERSAL', 'ADJUSTMENT') THEN "amountPaise"
            WHEN "type" IN ('CREDIT_REVERSAL', 'WRITE_OFF') THEN -"amountPaise"
            ELSE 0
          END
        ELSE 0 END), 0) AS "otherNetPaise"
      FROM credit_transactions
      WHERE "vendorId" = ${ctx.vendor.id} AND "createdAt" < ${nextMonthStart}
      GROUP BY "customerId"
    `;

    const aggMap = new Map(aggRows.map((r) => [r.customerId, r]));

    let totalOpeningPaise = 0;
    let totalUdhariPaise = 0;
    let totalPaymentsPaise = 0;
    let totalClosingPaise = 0;

    const rows = customers.map((c) => {
      const a = aggMap.get(c.id);
      const openingPaise = Number(a?.openingPaise ?? 0);
      const udhariPaise = Number(a?.udhariPaise ?? 0);
      const paymentsPaise = Number(a?.paymentsPaise ?? 0);
      const otherNetPaise = Number(a?.otherNetPaise ?? 0);
      const closingPaise = openingPaise + udhariPaise - paymentsPaise + otherNetPaise;

      totalOpeningPaise += openingPaise;
      totalUdhariPaise += udhariPaise;
      totalPaymentsPaise += paymentsPaise;
      totalClosingPaise += closingPaise;

      return {
        customerId: c.id,
        name: c.name,
        phone: c.phone,
        openingPaise,
        udhariPaise,
        paymentsPaise,
        closingPaise,
      };
    });

    return NextResponse.json({
      month: monthParam,
      totals: {
        openingPaise: totalOpeningPaise,
        udhariPaise: totalUdhariPaise,
        paymentsPaise: totalPaymentsPaise,
        closingPaise: totalClosingPaise,
      },
      rows,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
