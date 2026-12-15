import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireVendorContext } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { getExpectedStockMap } from "@/lib/services/inventory.service";

export async function GET() {
  try {
    const ctx = await requireVendorContext();
    const vendorId = ctx.vendor.id;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      todaySales,
      creditAccounts,
      todayRepayments,
      cashAccounts,
      recentClosings,
      pendingHandovers,
      openShifts,
      products,
      recentReceipts,
      pendingApprovals,
      openDisputes,
    ] = await Promise.all([
      prisma.sale.findMany({
        where: {
          vendorId,
          status: "COMPLETED",
          serverCreatedAt: { gte: startOfToday },
        },
        include: {
          payments: true,
          employee: { select: { id: true, displayName: true } },
        },
      }),
      prisma.customerCreditAccount.findMany({
        where: { vendorId },
      }),
      prisma.customerPayment.findMany({
        where: { vendorId, createdAt: { gte: startOfToday } },
      }),
      prisma.cashAccount.findMany({
        where: { vendorId },
        include: { employee: { select: { id: true, displayName: true } } },
      }),
      prisma.cashClosing.findMany({
        where: { vendorId },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
      prisma.cashHandover.count({
        where: { vendorId, status: "PENDING_CONFIRMATION" },
      }),
      prisma.attendanceShift.findMany({
        where: { vendorId, status: "OPEN" },
        include: { employee: { select: { id: true, displayName: true } } },
      }),
      prisma.product.findMany({
        where: { vendorId, active: true },
      }),
      prisma.stockReceipt.findMany({
        where: { vendorId },
        orderBy: { receiptDate: "desc" },
        take: 5,
        include: { supplier: { select: { name: true } } },
      }),
      prisma.creditApproval.count({ where: { vendorId, status: "PENDING" } }),
      prisma.creditDispute.count({ where: { vendorId, status: "OPEN" } }),
    ]);

    let totalSalesPaise = 0;
    let cashSalesPaise = 0;
    let upiSalesPaise = 0;
    let udhariSalesPaise = 0;
    const byEmployee = new Map<string, { name: string; totalPaise: number; count: number }>();

    for (const s of todaySales) {
      totalSalesPaise += s.totalPaise;
      const emp = byEmployee.get(s.employeeId) ?? {
        name: s.employee.displayName,
        totalPaise: 0,
        count: 0,
      };
      emp.totalPaise += s.totalPaise;
      emp.count += 1;
      byEmployee.set(s.employeeId, emp);

      for (const p of s.payments) {
        if (p.method === "CASH") cashSalesPaise += p.amountPaise;
        else if (p.method === "UPI") upiSalesPaise += p.amountPaise;
        else if (p.method === "UDHARI") udhariSalesPaise += p.amountPaise;
      }
    }

    const totalOutstandingUdhariPaise = creditAccounts.reduce(
      (sum, c) => sum + c.cachedBalancePaise,
      0
    );
    const activeCreditCustomers = creditAccounts.filter((c) => c.cachedBalancePaise > 0).length;
    const repaymentsTodayPaise = todayRepayments.reduce((sum, r) => sum + r.amountPaise, 0);
    const totalCashCustodyPaise = cashAccounts.reduce(
      (sum, a) => sum + a.cachedBalancePaise,
      0
    );

    const stockMap = await getExpectedStockMap(
      prisma,
      vendorId,
      products.map((p) => p.id)
    );
    const lowStockProducts = products
      .map((p) => ({
        id: p.id,
        name: p.name,
        unit: p.unit,
        expectedStock: stockMap.get(p.id) ?? 0,
        lowStockThreshold: Number(p.lowStockThreshold),
      }))
      .filter((p) => p.lowStockThreshold > 0 && p.expectedStock <= p.lowStockThreshold);

    return NextResponse.json({
      sales: {
        todayTotalPaise: totalSalesPaise,
        cashSalesPaise,
        upiSalesPaise,
        udhariSalesPaise,
        transactionCount: todaySales.length,
        employeeWise: Array.from(byEmployee.values()),
      },
      inventory: {
        totalProducts: products.length,
        lowStockCount: lowStockProducts.length,
        lowStockProducts,
        recentReceipts,
      },
      udhari: {
        totalOutstandingPaise: totalOutstandingUdhariPaise,
        newCreditTodayPaise: udhariSalesPaise,
        repaymentsTodayPaise,
        activeCreditCustomers,
        pendingApprovals,
        openDisputes,
      },
      cash: {
        totalCustodyPaise: totalCashCustodyPaise,
        accounts: cashAccounts,
        pendingHandovers,
        discrepancyCount: recentClosings.filter((c) => c.differencePaise !== 0).length,
      },
      attendance: {
        activeShiftsCount: openShifts.length,
        openShifts,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
