"use client";

import React, { useEffect, useState } from "react";
import { AlertTriangle, BookOpen, Boxes, Clock, IndianRupee, Wallet } from "lucide-react";
import { formatPaise } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

interface DashboardData {
  sales: {
    todayTotalPaise: number;
    cashSalesPaise: number;
    upiSalesPaise: number;
    udhariSalesPaise: number;
    transactionCount: number;
    employeeWise: Array<{ name: string; totalPaise: number; count: number }>;
  };
  inventory: {
    totalProducts: number;
    lowStockCount: number;
    lowStockProducts: Array<{ id: string; name: string; unit: string; expectedStock: number }>;
  };
  udhari: {
    totalOutstandingPaise: number;
    repaymentsTodayPaise: number;
    activeCreditCustomers: number;
    pendingApprovals: number;
    openDisputes: number;
  };
  cash: {
    totalCustodyPaise: number;
    pendingHandovers: number;
    discrepancyCount: number;
  };
  attendance: {
    activeShiftsCount: number;
  };
}

export default function VendorDashboardPage() {
  const { t } = useTranslation();
  const [data, setData] = useState<DashboardData | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/vendor")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => setData(json));
  }, []);

  if (!data) {
    return <div className="p-6 text-sm text-[#6B5B5F]">{t("Loading shop dashboard...")}</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 data-tour-target="dashboard-overview" className="text-xl font-bold text-[#211A1C]">{t("Shop Operational Dashboard")}</h1>
        <p className="text-xs text-[#6B5B5F]">
          {t("Live sales, Udhari receivables, cash custody, inventory, and active shifts.")}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
          <div className="flex items-center justify-between text-xs text-[#6B5B5F] mb-1">
            <span>{t("Today's Sales")}</span>
            <IndianRupee className="w-4 h-4 text-[#4B101D]" />
          </div>
          <div className="text-2xl font-bold text-[#4B101D]">
            {formatPaise(data.sales.todayTotalPaise)}
          </div>
          <div className="text-[11px] text-[#6B5B5F] mt-1">
            {data.sales.transactionCount} {t("tx")} • {t("Cash")} {formatPaise(data.sales.cashSalesPaise)} • UPI{" "}
            {formatPaise(data.sales.upiSalesPaise)}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
          <div className="flex items-center justify-between text-xs text-[#6B5B5F] mb-1">
            <span>{t("Udhari Outstanding")}</span>
            <BookOpen className="w-4 h-4 text-[#4B101D]" />
          </div>
          <div className="text-2xl font-bold text-[#211A1C]">
            {formatPaise(data.udhari.totalOutstandingPaise)}
          </div>
          <div className="text-[11px] text-[#6B5B5F] mt-1">
            {data.udhari.activeCreditCustomers} {t("customers")} • {t("Repaid today")}{" "}
            {formatPaise(data.udhari.repaymentsTodayPaise)}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
          <div className="flex items-center justify-between text-xs text-[#6B5B5F] mb-1">
            <span>{t("Cash Custody Held")}</span>
            <Wallet className="w-4 h-4 text-[#4B101D]" />
          </div>
          <div className="text-2xl font-bold text-[#211A1C]">
            {formatPaise(data.cash.totalCustodyPaise)}
          </div>
          <div className="text-[11px] text-[#6B5B5F] mt-1">
            {data.cash.pendingHandovers} {t("pending handovers")} • {data.cash.discrepancyCount} {t("discrepancies")}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
          <div className="flex items-center justify-between text-xs text-[#6B5B5F] mb-1">
            <span>{t("Active Shifts & Stock")}</span>
            <Clock className="w-4 h-4 text-[#4B101D]" />
          </div>
          <div className="text-2xl font-bold text-[#211A1C]">
            {data.attendance.activeShiftsCount} {t("shifts")}
          </div>
          <div className="text-[11px] text-[#6B5B5F] mt-1">
            {data.inventory.lowStockCount} {t("low stock items")}
          </div>
        </div>
      </div>

      {(data.udhari.pendingApprovals > 0 || data.udhari.openDisputes > 0 || data.inventory.lowStockCount > 0) && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 flex flex-wrap gap-4 text-xs font-medium text-amber-900">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4" />
            <span>{t("Action Needed:")}</span>
          </div>
          {data.udhari.pendingApprovals > 0 && (
            <span>{data.udhari.pendingApprovals} {t("Udhari approval(s)")}</span>
          )}
          {data.udhari.openDisputes > 0 && (
            <span>{data.udhari.openDisputes} {t("customer dispute(s)")}</span>
          )}
          {data.inventory.lowStockCount > 0 && (
            <span>{data.inventory.lowStockCount} {t("low stock item(s)")}</span>
          )}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-4 rounded-xl border border-[#E6DFE1]">
          <h2 className="font-semibold text-sm mb-3">{t("Employee-wise Sales Today")}</h2>
          {data.sales.employeeWise.length === 0 ? (
            <p className="text-xs text-[#6B5B5F]">{t("No sales recorded today.")}</p>
          ) : (
            <div className="space-y-2">
              {data.sales.employeeWise.map((e) => (
                <div
                  key={e.name}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-[#E6DFE1] last:border-0"
                >
                  <span>
                    {e.name} <span className="text-xs text-[#6B5B5F]">({e.count} {t("tx")})</span>
                  </span>
                  <span className="font-semibold text-[#4B101D]">{formatPaise(e.totalPaise)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl border border-[#E6DFE1]">
          <h2 className="font-semibold text-sm mb-3 flex items-center gap-1.5">
            <Boxes className="w-4 h-4 text-[#4B101D]" /> {t("Low Stock Alerts")}
          </h2>
          {data.inventory.lowStockProducts.length === 0 ? (
            <p className="text-xs text-[#6B5B5F]">{t("All tracked products are above threshold.")}</p>
          ) : (
            <div className="space-y-2">
              {data.inventory.lowStockProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-[#E6DFE1] last:border-0"
                >
                  <span>{p.name}</span>
                  <span className="font-semibold text-red-700">
                    {p.expectedStock} {t(p.unit)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
