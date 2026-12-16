"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Truck, CheckCircle2 } from "lucide-react";
import { formatPaise, rupeesToPaise } from "@/lib/format";
import { useTranslation } from "@/lib/i18n";

interface Supplier {
  id: string;
  name: string;
  phone: string | null;
}

interface Product {
  id: string;
  name: string;
  unit: string;
}

interface Receipt {
  id: string;
  receiptDate: string;
  invoiceReference: string | null;
  unlistedSupplier: string | null;
  totalCostPaise: number;
  verificationStatus: string;
  supplier: { name: string } | null;
  items: Array<{ id: string; quantity: string; unit: string; product: { name: string } }>;
}

export default function InwardPage() {
  const { t } = useTranslation();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [supName, setSupName] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [unlistedSupplier, setUnlistedSupplier] = useState("");
  const [invoiceRef, setInvoiceRef] = useState("");
  const [productId, setProductId] = useState("");
  const [qty, setQty] = useState("10");
  const [unit, setUnit] = useState("l");
  const [price, setPrice] = useState("60");
  const [confirmNow, setConfirmNow] = useState(true);

  const loadData = useCallback(async () => {
    const [sRes, pRes, rRes] = await Promise.all([
      fetch("/api/suppliers"),
      fetch("/api/products"),
      fetch("/api/inward"),
    ]);
    if (sRes.ok) setSuppliers((await sRes.json()).suppliers ?? []);
    if (pRes.ok) setProducts((await pRes.json()).products ?? []);
    if (rRes.ok) setReceipts((await rRes.json()).receipts ?? []);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const addSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) return;
    await fetch("/api/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: supName }),
    });
    setSupName("");
    await loadData();
  };

  const createReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;
    await fetch("/api/inward", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        supplierId: supplierId || null,
        unlistedSupplier: supplierId ? null : unlistedSupplier || "Walk-in Supplier",
        invoiceReference: invoiceRef || undefined,
        confirmImmediately: confirmNow,
        items: [
          {
            productId,
            quantity: Number(qty),
            unit,
            purchasePricePaise: rupeesToPaise(price || 0),
          },
        ],
      }),
    });
    setInvoiceRef("");
    await loadData();
  };

  const confirmDraft = async (id: string) => {
    await fetch(`/api/inward/${id}/confirm`, { method: "POST" });
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 data-tour-target="inward-receipts" className="text-xl font-bold">{t("Inward & Stock Receipts")}</h1>
        <p className="text-xs text-[#6B5B5F]">
          {t("Record every stock delivery. Only confirmed receipts increase available inventory.")}
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <form
          onSubmit={createReceipt}
          className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] space-y-3"
        >
          <h2 className="font-semibold text-sm flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-[#4B101D]" /> {t("Record Stock Receipt")}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={supplierId}
              onChange={(e) => setSupplierId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            >
              <option value="">{t("-- Unlisted Supplier --")}</option>
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            {!supplierId ? (
              <input
                type="text"
                placeholder={t("Supplier Name")}
                value={unlistedSupplier}
                onChange={(e) => setUnlistedSupplier(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
              />
            ) : (
              <input
                type="text"
                placeholder={t("Invoice Ref (optional)")}
                value={invoiceRef}
                onChange={(e) => setInvoiceRef(e.target.value)}
                className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
              />
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            <select
              required
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              className="col-span-2 px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            >
              <option value="">{t("-- Product --")}</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({t(p.unit)})
                </option>
              ))}
            </select>
            <input
              type="number"
              step="0.01"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              placeholder={t("Qty")}
              className="px-2 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            />
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className="px-2 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            >
              <option value="pcs">{t("pcs")}</option>
              <option value="ml">{t("ml")}</option>
              <option value="l">{t("l")}</option>
              <option value="g">{t("g")}</option>
              <option value="kg">{t("kg")}</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-3">
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder={t("Unit cost ₹")}
              className="w-32 px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            />
            <label className="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={confirmNow}
                onChange={(e) => setConfirmNow(e.target.checked)}
                className="accent-[#4B101D]"
              />
              {t("Confirm immediately")}
            </label>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
            >
              {t("Save Receipt")}
            </button>
          </div>
        </form>

        <form
          onSubmit={addSupplier}
          className="p-4 rounded-xl border border-[#E6DFE1] bg-white space-y-3 h-fit"
        >
          <h2 className="font-semibold text-sm">{t("Add Supplier")}</h2>
          <div className="flex gap-2">
            <input
              type="text"
              required
              placeholder={t("Supplier name (e.g. Amul Dairy)")}
              value={supName}
              onChange={(e) => setSupName(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
            >
              {t("Add")}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-2">
        <h2 className="font-semibold text-sm">{t("Receipt History")}</h2>
        {receipts.map((r) => (
          <div
            key={r.id}
            className="p-3.5 rounded-xl border border-[#E6DFE1] flex flex-wrap items-center justify-between gap-2 text-sm"
          >
            <div>
              <div className="font-semibold">
                {r.supplier?.name || r.unlistedSupplier || t("Supplier")} —{" "}
                {formatPaise(r.totalCostPaise)}
              </div>
              <div className="text-xs text-[#6B5B5F]">
                {r.items.map((i) => `${i.product.name} (${i.quantity} ${t(i.unit)})`).join(", ")} •{" "}
                {new Date(r.receiptDate).toLocaleDateString()}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                  r.verificationStatus === "CONFIRMED"
                    ? "bg-green-100 text-green-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {t(r.verificationStatus)}
              </span>
              {r.verificationStatus === "DRAFT" && (
                <button
                  type="button"
                  onClick={() => confirmDraft(r.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#4B101D] text-white text-xs"
                >
                  <CheckCircle2 className="w-3 h-3" /> {t("Confirm")}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
