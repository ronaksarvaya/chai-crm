"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { formatPaise } from "@/lib/format";

interface OverviewData {
  summary: {
    totalVendors: number;
    activeVendors: number;
    suspendedVendors: number;
    totalEmployees: number;
    totalSalesPaise: number;
    totalSalesCount: number;
    totalOutstandingUdhariPaise: number;
    totalRepaymentsPaise: number;
    openDisputes: number;
    cashDiscrepancies: number;
    openShifts: number;
    inventoryDiscrepancies: number;
  };
  salesTrend: Array<{ date: string; totalRupees: number }>;
  vendorPerformance: Array<{
    vendorId: string;
    businessName: string;
    salesPaise: number;
    count: number;
  }>;
  vendors: Array<{ id: string; businessName: string }>;
}

export default function SuperAdminDashboardPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [vendorId, setVendorId] = useState("");

  const load = useCallback(async () => {
    const qs = vendorId ? `?vendorId=${encodeURIComponent(vendorId)}` : "";
    const res = await fetch(`/api/admin/overview${qs}`);
    if (res.ok) {
      setData(await res.json());
    }
  }, [vendorId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  if (!data) {
    return <div className="p-6 text-sm text-[#6B5B5F]">Loading platform analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Platform Analytics (Read-Only)</h1>
          <p className="text-xs text-[#6B5B5F]">
            All Super Admin analytics views are logged to the immutable audit trail.
          </p>
        </div>
        <select
          value={vendorId}
          onChange={(e) => setVendorId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm bg-white"
        >
          <option value="">All Vendors</option>
          {data.vendors.map((v) => (
            <option key={v.id} value={v.id}>
              {v.businessName}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
          <div className="text-xs text-[#6B5B5F]">Vendors</div>
          <div className="text-2xl font-bold text-[#4B101D]">{data.summary.totalVendors}</div>
          <div className="text-[11px] text-[#6B5B5F]">
            {data.summary.activeVendors} active • {data.summary.suspendedVendors} suspended
          </div>
        </div>
        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
          <div className="text-xs text-[#6B5B5F]">Platform Sales</div>
          <div className="text-2xl font-bold text-[#4B101D]">
            {formatPaise(data.summary.totalSalesPaise)}
          </div>
          <div className="text-[11px] text-[#6B5B5F]">
            {data.summary.totalSalesCount} tx • {data.summary.totalEmployees} employees
          </div>
        </div>
        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
          <div className="text-xs text-[#6B5B5F]">Udhari & Collections</div>
          <div className="text-2xl font-bold">
            {formatPaise(data.summary.totalOutstandingUdhariPaise)}
          </div>
          <div className="text-[11px] text-[#6B5B5F]">
            Repaid: {formatPaise(data.summary.totalRepaymentsPaise)}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
          <div className="text-xs text-[#6B5B5F]">Exceptions & Shifts</div>
          <div className="text-2xl font-bold">{data.summary.openDisputes} disputes</div>
          <div className="text-[11px] text-[#6B5B5F]">
            {data.summary.cashDiscrepancies} cash diffs • {data.summary.openShifts} open shifts
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-white">
          <h2 className="font-semibold text-sm mb-4">Daily Sales Trend (₹)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.salesTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6DFE1" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="totalRupees" fill="#4B101D" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-[#E6DFE1] bg-white">
          <h2 className="font-semibold text-sm mb-3">Vendor Performance</h2>
          <div className="space-y-2">
            {data.vendorPerformance.map((v) => (
              <div
                key={v.vendorId}
                className="flex items-center justify-between text-sm py-2 border-b border-[#E6DFE1] last:border-0"
              >
                <span>
                  {v.businessName}{" "}
                  <span className="text-xs text-[#6B5B5F]">({v.count} sales)</span>
                </span>
                <span className="font-bold text-[#4B101D]">{formatPaise(v.salesPaise)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
