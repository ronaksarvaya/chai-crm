"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Boxes } from "lucide-react";
import { translateInterfaceMessage, useTranslation } from "@/lib/i18n";

interface StockItem {
  id: string;
  name: string;
  unit: string;
  expectedStock: number;
  lowStockThreshold: number;
  isLowStock: boolean;
}

interface Movement {
  id: string;
  quantityDelta: string;
  unit: string;
  movementType: string;
  reason: string | null;
  createdAt: string;
  product: { name: string };
}

export default function InventoryPage() {
  const { t, locale } = useTranslation();
  const [items, setItems] = useState<StockItem[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [productId, setProductId] = useState("");
  const [actualQty, setActualQty] = useState("");
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");

  const loadInventory = useCallback(async () => {
    const res = await fetch("/api/inventory");
    if (res.ok) {
      const json = await res.json();
      setItems(json.items ?? []);
      setMovements(json.movements ?? []);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadInventory(), 0);
    return () => window.clearTimeout(timer);
  }, [loadInventory]);

  const handleReconcile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId || actualQty === "") return;
    const res = await fetch("/api/inventory/adjustments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "RECONCILE",
        productId,
        actualQty: Number(actualQty),
        reason,
      }),
    });
    if (res.ok) {
      setActualQty("");
      setReason("");
      setMsg(t("Physical stock reconciled and logged."));
      await loadInventory();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 data-tour-target="inventory-ledger" className="text-xl font-bold">{t("Inventory Ledger & Reconciliation")}</h1>
        <p className="text-xs text-[#6B5B5F]">
          {t("Expected stock is calculated from append-only movements. Reconcile physical counts here.")}
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-sm text-[#4B101D]">
          {msg}
        </div>
      )}

      <form
        onSubmit={handleReconcile}
        className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] grid sm:grid-cols-4 gap-3"
      >
        <select
          required
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
        >
          <option value="">{t("-- Select Product --")}</option>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} ({t("Expected:")} {i.expectedStock} {t(i.unit)})
            </option>
          ))}
        </select>
        <input
          type="number"
          step="0.01"
          required
          placeholder={t("Actual Physical Qty")}
          value={actualQty}
          onChange={(e) => setActualQty(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
        />
        <input
          type="text"
          required
          placeholder={t("Reason (e.g. Evening count)")}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
        >
          {t("Reconcile Stock")}
        </button>
      </form>

      <div className="grid sm:grid-cols-3 gap-3">
        {items.map((i) => (
          <div key={i.id} className="p-4 rounded-xl border border-[#E6DFE1] bg-white">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm flex items-center gap-1.5">
                <Boxes className="w-4 h-4 text-[#4B101D]" /> {i.name}
              </span>
              {i.isLowStock && (
                <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 text-[10px] font-bold">
                  {t("LOW")}
                </span>
              )}
            </div>
            <div className="text-xl font-bold text-[#4B101D] mt-1">
              {i.expectedStock} <span className="text-xs font-normal text-[#6B5B5F]">{t(i.unit)}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <h2 className="font-semibold text-sm">{t("Recent Ledger Movements")}</h2>
        <div className="border border-[#E6DFE1] rounded-xl overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-[#F8F5F5] border-b border-[#E6DFE1]">
              <tr>
                <th className="p-2.5">{t("Product")}</th>
                <th className="p-2.5">{t("Type")}</th>
                <th className="p-2.5">{t("Delta")}</th>
                <th className="p-2.5">{t("Reason")}</th>
                <th className="p-2.5">{t("Time")}</th>
              </tr>
            </thead>
            <tbody>
              {movements.map((m) => (
                <tr key={m.id} className="border-b border-[#E6DFE1] last:border-0">
                  <td className="p-2.5 font-medium">{m.product.name}</td>
                  <td className="p-2.5">{t(m.movementType)}</td>
                  <td
                    className={`p-2.5 font-bold ${
                      Number(m.quantityDelta) >= 0 ? "text-green-700" : "text-red-700"
                    }`}
                  >
                    {Number(m.quantityDelta) > 0 ? "+" : ""}
                    {m.quantityDelta} {t(m.unit)}
                  </td>
                  <td className="p-2.5 text-[#6B5B5F]">
                    {m.reason ? translateInterfaceMessage(m.reason, locale) : "—"}
                  </td>
                  <td className="p-2.5 text-[#6B5B5F]">
                    {new Date(m.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
