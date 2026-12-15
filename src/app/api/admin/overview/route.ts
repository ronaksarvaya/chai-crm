import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireSuperAdmin } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { logAudit } from "@/lib/services/audit.service";

export async function GET(req: NextRequest) {
  try {
    const ctx = await requireSuperAdmin();
    const vendorId = req.nextUrl.searchParams.get("vendorId") || undefined;
    const dateFrom = req.nextUrl.searchParams.get("dateFrom");
    const dateTo = req.nextUrl.searchParams.get("dateTo");

    const dateFilter =
      dateFrom || dateTo
        ? {
            ...(dateFrom ? { gte: new Date(dateFrom) } : {}),
            ...(dateTo ? { lte: new Date(dateTo) } : {}),
          }
        : undefined;

    const [
      vendors,
      totalEmployees,
      completedSales,
      creditAccounts,
      repayments,
      openDisputes,
      cashDiscrepancies,
      openShifts,
      stockAdjustments,
      stockReceiptsCount,
    ] = await Promise.all([
      prisma.vendor.findMany({
        select: { id: true, businessName: true, status: true, createdAt: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.employee.count({ where: vendorId ? { vendorId } : undefined }),
      prisma.sale.findMany({
        where: {
          status: "COMPLETED",
          ...(vendorId ? { vendorId } : {}),
          ...(dateFilter ? { serverCreatedAt: dateFilter } : {}),
        },
        select: {
          id: true,
          vendorId: true,
          totalPaise: true,
          serverCreatedAt: true,
          vendor: { select: { businessName: true } },
        },
        orderBy: { serverCreatedAt: "asc" },
        take: 5000,
      }),
      prisma.customerCreditAccount.findMany({
        where: vendorId ? { vendorId } : undefined,
        select: { cachedBalancePaise: true },
      }),
      prisma.customerPayment.aggregate({
        where: {
          ...(vendorId ? { vendorId } : {}),
          ...(dateFilter ? { createdAt: dateFilter } : {}),
        },
        _sum: { amountPaise: true },
        _count: true,
      }),
      prisma.creditDispute.count({
        where: {
          status: "OPEN",
          ...(vendorId ? { vendorId } : {}),
        },
      }),
      prisma.cashClosing.count({
        where: {
          differencePaise: { not: 0 },
          ...(vendorId ? { vendorId } : {}),
        },
      }),
      prisma.attendanceShift.count({
        where: {
          status: "OPEN",
          ...(vendorId ? { vendorId } : {}),
        },
      }),
      prisma.stockAdjustment.count({
        where: {
          differenceQty: { not: 0 },
          ...(vendorId ? { vendorId } : {}),
        },
      }),
      prisma.stockReceipt.count({
        where: {
          verificationStatus: "CONFIRMED",
          ...(vendorId ? { vendorId } : {}),
        },
      }),
    ]);

    const totalSalesPaise = completedSales.reduce((sum, s) => sum + s.totalPaise, 0);
    const totalOutstandingPaise = creditAccounts.reduce((sum, c) => sum + c.cachedBalancePaise, 0);

    // Aggregate daily sales trend & vendor-wise performance
    const trendMap = new Map<string, number>();
    const vendorPerfMap = new Map<string, { vendorId: string; businessName: string; salesPaise: number; count: number }>();

    for (const s of completedSales) {
      const day = s.serverCreatedAt.toISOString().slice(0, 10);
      trendMap.set(day, (trendMap.get(day) ?? 0) + s.totalPaise);

      const vp = vendorPerfMap.get(s.vendorId) ?? {
        vendorId: s.vendorId,
        businessName: s.vendor.businessName,
        salesPaise: 0,
        count: 0,
      };
      vp.salesPaise += s.totalPaise;
      vp.count += 1;
      vendorPerfMap.set(s.vendorId, vp);
    }

    await logAudit(prisma, {
      actorUserId: ctx.user.id,
      actorRole: ctx.user.globalRole,
      action: "SUPER_ADMIN_ANALYTICS_VIEWED",
      entityType: "Platform",
      entityId: vendorId ?? "ALL",
    });

    return NextResponse.json({
      summary: {
        totalVendors: vendors.length,
        activeVendors: vendors.filter((v) => v.status === "ACTIVE").length,
        suspendedVendors: vendors.filter((v) => v.status === "SUSPENDED").length,
        totalEmployees,
        totalSalesPaise,
        totalSalesCount: completedSales.length,
        totalOutstandingUdhariPaise: totalOutstandingPaise,
        totalRepaymentsPaise: repayments._sum.amountPaise ?? 0,
        totalRepaymentsCount: repayments._count,
        openDisputes,
        cashDiscrepancies,
        openShifts,
        inventoryDiscrepancies: stockAdjustments,
        confirmedReceipts: stockReceiptsCount,
      },
      salesTrend: Array.from(trendMap.entries()).map(([date, totalPaise]) => ({
        date,
        totalRupees: Math.round(totalPaise / 100),
      })),
      vendorPerformance: Array.from(vendorPerfMap.values()).sort(
        (a, b) => b.salesPaise - a.salesPaise
      ),
      vendors,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
