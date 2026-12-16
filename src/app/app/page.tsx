"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  ShoppingCart,
  Trash2,
  UserCheck,
  WifiOff,
} from "lucide-react";
import { ProductIcon } from "@/components/ui/IconPicker";
import { formatPaise, rupeesToPaise } from "@/lib/format";
import {
  cacheOfflineProducts,
  enqueueOfflineSale,
  getOfflineProducts,
} from "@/lib/offline/indexeddb";
import { translateInterfaceMessage, useTranslation } from "@/lib/i18n";

interface Product {
  id: string;
  name: string;
  productType: string;
  icon: string;
  unit: string;
  sellingPricePaise: number;
}

interface Customer {
  id: string;
  name: string;
  phone: string;
  creditLimitPaise: number;
  creditAccount?: { cachedBalancePaise: number } | null;
}

interface CartItem {
  product: Product;
  quantity: number;
}

export default function SalesTerminalPage() {
  const { t, locale } = useTranslation();
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMode, setPaymentMode] = useState<"CASH" | "UPI" | "UDHARI" | "SPLIT">("CASH");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [splitCash, setSplitCash] = useState("");
  const [splitUpi, setSplitUpi] = useState("");
  const [splitUdhari, setSplitUdhari] = useState("");
  const [activeShift, setActiveShift] = useState<{ id: string; startAt: string } | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadTerminalData = useCallback(async () => {
    try {
      const [prodRes, shiftRes, custRes] = await Promise.all([
        fetch("/api/products"),
        fetch("/api/attendance/shifts"),
        fetch("/api/customers"),
      ]);

      if (prodRes.ok) {
        const data = await prodRes.json();
        const sellables = (data.products as Product[]).filter(
          (p) => p.productType !== "RAW_MATERIAL"
        );
        setProducts(sellables);
        await cacheOfflineProducts(sellables);
      }
      if (shiftRes.ok) {
        const sData = await shiftRes.json();
        setActiveShift(sData.activeShift ?? null);
      }
      if (custRes.ok) {
        const cData = await custRes.json();
        setCustomers(cData.customers ?? []);
      }
    } catch {
      const offline = await getOfflineProducts();
      if (offline.length > 0) {
        setProducts(offline);
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadTerminalData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadTerminalData]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.product.id === product.id);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.product.id === productId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const submitSale = async (
    itemsToSell: Array<{ productId: string; quantity: number }>,
    payments: Array<{ method: "CASH" | "UPI" | "UDHARI" | "OTHER"; amountPaise: number }>,
    totalPaise: number,
    customerId?: string | null
  ) => {
    setSubmitting(true);
    setStatusMsg(null);
    const idempotencyKey = crypto.randomUUID();
    const clientTimestamp = new Date().toISOString();

    try {
      if (!navigator.onLine) {
        if (payments.some((p) => p.method === "UDHARI")) {
          setStatusMsg({
            type: "err",
            text: t("Offline Udhari is restricted. Please connect to internet for credit sales."),
          });
          return;
        }
        await enqueueOfflineSale({
          idempotencyKey,
          clientTimestamp,
          items: itemsToSell,
          payments,
          customerId: customerId ?? null,
          totalPaise,
          status: "PENDING",
        });
        setCart([]);
        setStatusMsg({
          type: "ok",
          text: t("Saved offline ({{amount}}). Will sync when online.", { amount: formatPaise(totalPaise) }),
        });
        return;
      }

      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          items: itemsToSell,
          payments,
          customerId: customerId || null,
          clientCreatedAt: clientTimestamp,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: json.error ? translateInterfaceMessage(json.error, locale) : t("Failed to record sale") });
        return;
      }

      setCart([]);
      setSplitCash("");
      setSplitUpi("");
      setSplitUdhari("");
      setStatusMsg({
        type: "ok",
        text: json.pendingApproval
          ? t("Sale recorded as Pending Approval ({{amount}})", { amount: formatPaise(totalPaise) })
          : t("Sale recorded: {{amount}}", { amount: formatPaise(totalPaise) }),
      });
    } catch {
      // Fallback to offline queue if network drops mid-request
      await enqueueOfflineSale({
        idempotencyKey,
        clientTimestamp,
        items: itemsToSell,
        payments,
        customerId: customerId ?? null,
        totalPaise,
        status: "PENDING",
      });
      setCart([]);
      setStatusMsg({
        type: "ok",
        text: t("Network unreachable — saved offline ({{amount}}).", { amount: formatPaise(totalPaise) }),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleInstantOneTap = (product: Product, method: "CASH" | "UPI") => {
    submitSale(
      [{ productId: product.id, quantity: 1 }],
      [{ method, amountPaise: product.sellingPricePaise }],
      product.sellingPricePaise
    );
  };

  const cartTotalPaise = cart.reduce(
    (sum, item) => sum + item.product.sellingPricePaise * item.quantity,
    0
  );

  const handleCheckout = () => {
    if (cart.length === 0) return;
    const items = cart.map((c) => ({ productId: c.product.id, quantity: c.quantity }));

    if (paymentMode === "SPLIT") {
      const cashP = rupeesToPaise(splitCash || 0);
      const upiP = rupeesToPaise(splitUpi || 0);
      const udhariP = rupeesToPaise(splitUdhari || 0);
      const payments: Array<{ method: "CASH" | "UPI" | "UDHARI"; amountPaise: number }> = [];
      if (cashP > 0) payments.push({ method: "CASH", amountPaise: cashP });
      if (upiP > 0) payments.push({ method: "UPI", amountPaise: upiP });
      if (udhariP > 0) payments.push({ method: "UDHARI", amountPaise: udhariP });
      submitSale(items, payments, cartTotalPaise, udhariP > 0 ? selectedCustomerId : null);
    } else {
      submitSale(
        items,
        [{ method: paymentMode, amountPaise: cartTotalPaise }],
        cartTotalPaise,
        paymentMode === "UDHARI" ? selectedCustomerId : null
      );
    }
  };

  const toggleShift = async () => {
    const action = activeShift ? "END" : "START";
    const res = await fetch("/api/attendance/shifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    if (res.ok) {
      await loadTerminalData();
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Shift Status */}
      <div data-tour-target="shift-control" className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8F5F5] border border-[#E6DFE1]">
        <div className="flex items-center gap-2.5">
          <Clock className="w-5 h-5 text-[#4B101D]" />
          <div>
            <div className="text-sm font-semibold">
              {activeShift ? t("Shift Active") : t("Shift Not Started")}
            </div>
            <div className="text-xs text-[#6B5B5F]">
              {activeShift
                ? `${t("Started at")} ${new Date(activeShift.startAt).toLocaleTimeString()}`
                : t("Tap Start Shift to track your attendance")}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={toggleShift}
          className={`px-4 py-2 rounded-lg text-xs font-semibold ${
            activeShift
              ? "bg-white border border-[#4B101D] text-[#4B101D] hover:bg-[#F8F5F5]"
              : "bg-[#4B101D] text-white hover:bg-[#3B0C16]"
          }`}
        >
          {activeShift ? t("End Shift") : t("Start Shift")}
        </button>
      </div>

      {statusMsg && (
        <div
          className={`p-3 rounded-lg text-sm font-medium flex items-center gap-2 ${
            statusMsg.type === "ok"
              ? "bg-green-50 border border-green-200 text-green-800"
              : "bg-red-50 border border-red-200 text-red-800"
          }`}
        >
          {statusMsg.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <WifiOff className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Product Grid */}
        <div className="lg:col-span-2 space-y-3">
          <h1 data-tour-target="sales-products" className="text-lg font-bold text-[#211A1C]">{t("Quick Sales Terminal")}</h1>
          {products.length === 0 ? (
            <div className="p-8 text-center rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] text-sm text-[#6B5B5F]">
              {t("No sellable products configured yet. Add products in Products & Recipes.")}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="rounded-xl border border-[#E6DFE1] bg-white p-3.5 flex flex-col justify-between gap-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-lg bg-[#F8F5F5] text-[#4B101D] flex items-center justify-center shrink-0">
                      <ProductIcon name={product.icon} className="w-5 h-5" />
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-base text-[#4B101D]">
                        {formatPaise(product.sellingPricePaise)}
                      </div>
                      <div className="text-[11px] text-[#6B5B5F]">{t("per")} {t(product.unit)}</div>
                    </div>
                  </div>

                  <div className="font-semibold text-sm leading-snug">{product.name}</div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => handleInstantOneTap(product, "CASH")}
                      className="col-span-2 py-2.5 px-2 rounded-lg bg-[#4B101D] text-white font-bold text-xs hover:bg-[#3B0C16] active:scale-[0.98] disabled:opacity-50"
                    >
                      {t("+1 Cash")}
                    </button>
                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      title={t("Add to multi-item cart")}
                      className="py-2.5 rounded-lg border border-[#E6DFE1] bg-[#F8F5F5] text-[#4B101D] font-bold text-xs hover:border-[#7B1E32] flex items-center justify-center"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Multi-Item / Split / Udhari Cart */}
        <div data-tour-target="payment-cart" className="rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] p-4 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base flex items-center gap-2">
              <ShoppingCart className="w-4 h-4 text-[#4B101D]" />
              {t("Order Cart")}
            </h2>
            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="text-xs text-[#6B5B5F] hover:text-[#4B101D] inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> {t("Clear")}
              </button>
            )}
          </div>

          {cart.length === 0 ? (
            <p className="text-xs text-[#6B5B5F] py-4 text-center">
              {t("Tap +1 Cash for instant single-item sales, or tap + to build a multi-item / UPI / Udhari / Split order.")}
            </p>
          ) : (
            <div className="space-y-2.5">
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  className="bg-white p-2.5 rounded-lg border border-[#E6DFE1] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium truncate">{item.product.name}</div>
                    <div className="text-xs text-[#6B5B5F]">
                      {formatPaise(item.product.sellingPricePaise)} × {item.quantity} ={" "}
                      <strong>
                        {formatPaise(item.product.sellingPricePaise * item.quantity)}
                      </strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.product.id, -1)}
                      className="w-7 h-7 rounded border border-[#E6DFE1] flex items-center justify-center"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-6 text-center text-xs font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.product.id, 1)}
                      className="w-7 h-7 rounded border border-[#E6DFE1] flex items-center justify-center"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}

              <div className="pt-2 border-t border-[#E6DFE1] flex items-center justify-between font-bold text-base">
                <span>{t("Total")}</span>
                <span className="text-[#4B101D]">{formatPaise(cartTotalPaise)}</span>
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {(["CASH", "UPI", "UDHARI", "SPLIT"] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPaymentMode(mode)}
                    className={`py-2 rounded-lg text-xs font-semibold border ${
                      paymentMode === mode
                        ? "bg-[#4B101D] text-white border-[#4B101D]"
                        : "bg-white text-[#211A1C] border-[#E6DFE1]"
                    }`}
                  >
                    {t(mode)}
                  </button>
                ))}
              </div>

              {paymentMode === "SPLIT" && (
                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="number"
                    placeholder={t("Cash ₹")}
                    value={splitCash}
                    onChange={(e) => setSplitCash(e.target.value)}
                    className="px-2 py-2 rounded-lg border border-[#E6DFE1] bg-white text-xs"
                  />
                  <input
                    type="number"
                    placeholder={t("UPI ₹")}
                    value={splitUpi}
                    onChange={(e) => setSplitUpi(e.target.value)}
                    className="px-2 py-2 rounded-lg border border-[#E6DFE1] bg-white text-xs"
                  />
                  <input
                    type="number"
                    placeholder={t("Udhari ₹")}
                    value={splitUdhari}
                    onChange={(e) => setSplitUdhari(e.target.value)}
                    className="px-2 py-2 rounded-lg border border-[#E6DFE1] bg-white text-xs"
                  />
                </div>
              )}

              {(paymentMode === "UDHARI" || (paymentMode === "SPLIT" && Number(splitUdhari) > 0)) && (
                <div>
                  <label className="block text-xs font-medium mb-1 flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-[#4B101D]" /> {t("Select Customer")}
                  </label>
                  <select
                    value={selectedCustomerId}
                    onChange={(e) => setSelectedCustomerId(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border border-[#E6DFE1] bg-white text-xs"
                  >
                    <option value="">{t("-- Choose customer --")}</option>
                    {customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone}) — {t("Bal:")} {formatPaise(c.creditAccount?.cachedBalancePaise ?? 0)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={handleCheckout}
                className="w-full py-3 rounded-lg bg-[#4B101D] text-white font-bold text-sm hover:bg-[#3B0C16] disabled:opacity-50"
              >
                {submitting ? t("Recording...") : `${t("Complete Sale")} (${formatPaise(cartTotalPaise)})`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
