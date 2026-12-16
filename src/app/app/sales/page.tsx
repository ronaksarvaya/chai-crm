"use client";

import React, { useEffect, useState, useCallback } from "react";
import { RotateCcw } from "lucide-react";
import { formatPaise } from "@/lib/format";
import { translateInterfaceMessage, useTranslation } from "@/lib/i18n";

interface SaleRow {
  id: string;
  totalPaise: number;
  status: string;
  isOfflineSync: boolean;
  serverCreatedAt: string;
  employee: { id: string; displayName: string };
  customer: { id: string; name: string } | null;
  items: Array<{ id: string; productNameSnapshot: string; quantity: number; lineTotalPaise: number }>;
  payments: Array<{ id: string; method: string; amountPaise: number }>;
  reversal: { id: string; reason: string; createdAt: string } | null;
}

export default function SalesHistoryPage() {
  const { t, locale } = useTranslation();
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [reversingId, setReversingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");

  const loadSales = useCallback(async () => {
    const res = await fetch("/api/sales");
    if (res.ok) {
      const json = await res.json();
      setSales(json.sales ?? []);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadSales(), 0);
    return () => window.clearTimeout(timer);
  }, [loadSales]);

  const handleReverse = async (saleId: string) => {
    if (!reason.trim()) return;
    setMsg("");
    const res = await fetch(`/api/sales/${saleId}/reverse`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error ? translateInterfaceMessage(json.error, locale) : t("Reversal failed"));
      return;
    }
    setReversingId(null);
    setReason("");
    setMsg(t("Sale reversed and inventory/credit/cash adjusted."));
    await loadSales();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 data-tour-target="sales-history" className="text-xl font-bold">{t("Sales & Reversals")}</h1>
          <p className="text-xs text-[#6B5B5F]">
            {t("Every sale has an immutable transaction record. Corrections use audited reversals.")}
          </p>
        </div>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-sm text-[#4B101D]">
          {msg}
        </div>
      )}

      <div className="space-y-3">
        {sales.length === 0 ? (
          <div className="p-8 text-center border border-[#E6DFE1] rounded-xl text-sm text-[#6B5B5F]">
            {t("No sales recorded yet.")}
          </div>
        ) : (
          sales.map((s) => (
            <div key={s.id} className="p-4 rounded-xl border border-[#E6DFE1] bg-white space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-base text-[#4B101D]">
                    {formatPaise(s.totalPaise)}
                  </span>{" "}
                  <span className="text-xs text-[#6B5B5F]">
                    {t("by")} {s.employee.displayName} • {new Date(s.serverCreatedAt).toLocaleString()}
                  </span>
                  {s.customer && (
                    <span className="ml-2 text-xs font-medium text-[#7B1E32]">
                      {t("Customer:")} {s.customer.name}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      s.status === "COMPLETED"
                        ? "bg-green-100 text-green-800"
                        : s.status === "REVERSED"
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {t(s.status)}
                  </span>
                  {s.status === "COMPLETED" && (
                    <button
                      type="button"
                      onClick={() => setReversingId(s.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[#E6DFE1] text-xs hover:border-[#4B101D]"
                    >
                      <RotateCcw className="w-3 h-3" /> {t("Reverse")}
                    </button>
                  )}
                </div>
              </div>

              <div className="text-xs text-[#6B5B5F] flex flex-wrap gap-3">
                <span>
                  {t("Items")}:{" "}
                  {s.items.map((i) => `${i.productNameSnapshot} ×${i.quantity}`).join(", ")}
                </span>
                <span>
                  {t("Paid")}:{" "}
                  {s.payments.map((p) => `${t(p.method)} ${formatPaise(p.amountPaise)}`).join(" + ")}
                </span>
              </div>

              {s.reversal && (
                <div className="text-xs text-red-700 bg-red-50 p-2 rounded">
                  {t("Reversed")}: {s.reversal.reason}
                </div>
              )}

              {reversingId === s.id && (
                <div className="pt-2 flex gap-2">
                  <input
                    type="text"
                    placeholder={t("Reason for reversal...")}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    className="flex-1 px-3 py-1.5 rounded border border-[#E6DFE1] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => handleReverse(s.id)}
                    className="px-3 py-1.5 rounded bg-[#4B101D] text-white text-xs font-semibold"
                  >
                    {t("Confirm Reversal")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setReversingId(null)}
                    className="px-3 py-1.5 rounded border border-[#E6DFE1] text-xs"
                  >
                    {t("Cancel")}
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
