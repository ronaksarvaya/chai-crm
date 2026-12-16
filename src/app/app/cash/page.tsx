"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Wallet, ArrowRightLeft } from "lucide-react";
import { formatPaise, rupeesToPaise } from "@/lib/format";
import { translateInterfaceMessage, useTranslation } from "@/lib/i18n";

interface CashAccount {
  id: string;
  label: string;
  cachedBalancePaise: number;
  employee: { id: string; displayName: string } | null;
}

interface CashClosing {
  id: string;
  expectedPaise: number;
  declaredPaise: number;
  differencePaise: number;
  explanation: string | null;
  reviewStatus: string;
  createdAt: string;
  employee: { displayName: string };
}

interface CashHandover {
  id: string;
  amountPaise: number;
  status: string;
  reference: string | null;
  createdAt: string;
  sender: { displayName: string };
}

export default function CashCustodyPage() {
  const { t, locale } = useTranslation();
  const [accounts, setAccounts] = useState<CashAccount[]>([]);
  const [closings, setClosings] = useState<CashClosing[]>([]);
  const [handovers, setHandovers] = useState<CashHandover[]>([]);
  const [declaredRupees, setDeclaredRupees] = useState("");
  const [explanation, setExplanation] = useState("");
  const [handoverRupees, setHandoverRupees] = useState("");
  const [handoverRef, setHandoverRef] = useState("");
  const [msg, setMsg] = useState("");

  const loadData = useCallback(async () => {
    const [cRes, clRes, hRes] = await Promise.all([
      fetch("/api/cash/custody"),
      fetch("/api/cash/closings"),
      fetch("/api/cash/handovers"),
    ]);
    if (cRes.ok) setAccounts((await cRes.json()).accounts ?? []);
    if (clRes.ok) setClosings((await clRes.json()).closings ?? []);
    if (hRes.ok) setHandovers((await hRes.json()).handovers ?? []);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const submitClosing = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/cash/closings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        declaredPaise: rupeesToPaise(declaredRupees || 0),
        explanation: explanation || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error ? translateInterfaceMessage(json.error, locale) : t("Closing failed"));
      return;
    }
    setDeclaredRupees("");
    setExplanation("");
    setMsg(t("Shift cash closing recorded."));
    await loadData();
  };

  const initiateHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/cash/handovers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "INITIATE",
        amountPaise: rupeesToPaise(handoverRupees || 0),
        reference: handoverRef || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error ? translateInterfaceMessage(json.error, locale) : t("Handover failed"));
      return;
    }
    setHandoverRupees("");
    setHandoverRef("");
    setMsg(t("Handover initiated — awaiting receiver confirmation."));
    await loadData();
  };

  const confirmHandover = async (handoverId: string, confirmed: boolean) => {
    await fetch("/api/cash/handovers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CONFIRM", handoverId, confirmed }),
    });
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 data-tour-target="cash-custody" className="text-xl font-bold">{t("Cash Custody & Settlement")}</h1>
        <p className="text-xs text-[#6B5B5F]">
          {t("Physical cash held by employees is tracked separately from revenue. Handovers require receiver confirmation.")}
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-sm text-[#4B101D]">
          {msg}
        </div>
      )}

      <div className="grid sm:grid-cols-3 gap-3">
        {accounts.map((a) => (
          <div key={a.id} className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
            <div className="text-xs text-[#6B5B5F] flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-[#4B101D]" /> {translateInterfaceMessage(a.label, locale)}
            </div>
            <div className="text-2xl font-bold text-[#4B101D] mt-1">
              {formatPaise(a.cachedBalancePaise)}
            </div>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <form onSubmit={submitClosing} className="p-4 rounded-xl border border-[#E6DFE1] space-y-3">
          <h2 data-tour-target="cash-closing" className="font-semibold text-sm">{t("Declare Shift Cash Closing")}</h2>
          <input
            type="number"
            required
            min="0"
            placeholder={t("Declared Physical Cash (₹)")}
            value={declaredRupees}
            onChange={(e) => setDeclaredRupees(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
          />
          <input
            type="text"
            placeholder={t("Explanation (required if discrepancy)")}
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
          >
            {t("Submit Cash Closing")}
          </button>
        </form>

        <form onSubmit={initiateHandover} className="p-4 rounded-xl border border-[#E6DFE1] space-y-3">
          <h2 data-tour-target="cash-handover" className="font-semibold text-sm flex items-center gap-1.5">
            <ArrowRightLeft className="w-4 h-4 text-[#4B101D]" /> {t("Hand Over Cash to Owner")}
          </h2>
          <input
            type="number"
            required
            min="1"
            placeholder={t("Amount to Hand Over (₹)")}
            value={handoverRupees}
            onChange={(e) => setHandoverRupees(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
          />
          <input
            type="text"
            placeholder={t("Reference / Note (optional)")}
            value={handoverRef}
            onChange={(e) => setHandoverRef(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
          >
            {t("Initiate Handover")}
          </button>
        </form>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h2 className="font-semibold text-sm">{t("Cash Handovers")}</h2>
          {handovers.map((h) => (
            <div key={h.id} className="p-3 rounded-xl border border-[#E6DFE1] flex items-center justify-between text-xs">
              <div>
                <strong>{h.sender.displayName}</strong> — {formatPaise(h.amountPaise)}
                <div className="text-[#6B5B5F]">{new Date(h.createdAt).toLocaleString()}</div>
              </div>
              {h.status === "PENDING_CONFIRMATION" ? (
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => confirmHandover(h.id, true)}
                    className="px-2.5 py-1 rounded bg-[#4B101D] text-white font-semibold"
                  >
                    {t("Confirm Receipt")}
                  </button>
                  <button
                    type="button"
                    onClick={() => confirmHandover(h.id, false)}
                    className="px-2.5 py-1 rounded border border-[#E6DFE1]"
                  >
                    {t("Reject")}
                  </button>
                </div>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-[#F8F5F5] font-semibold">{t(h.status)}</span>
              )}
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <h2 className="font-semibold text-sm">{t("Recent Shift Closings")}</h2>
          {closings.map((c) => (
            <div key={c.id} className="p-3 rounded-xl border border-[#E6DFE1] text-xs space-y-1">
              <div className="flex justify-between font-semibold">
                <span>{c.employee.displayName}</span>
                <span className={c.differencePaise === 0 ? "text-green-700" : "text-red-700"}>
                  {t("Diff:")} {formatPaise(c.differencePaise)}
                </span>
              </div>
              <div className="text-[#6B5B5F]">
                {t("Expected")} {formatPaise(c.expectedPaise)} • {t("Declared")} {formatPaise(c.declaredPaise)}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
