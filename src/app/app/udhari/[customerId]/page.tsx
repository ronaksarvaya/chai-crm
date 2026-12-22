"use client";

import React, { useEffect, useState, useCallback, useRef } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ExternalLink,
  PlusCircle,
  Wallet,
} from "lucide-react";
import { formatPaise, rupeesToPaise } from "@/lib/format";
import { syncCustomerTxtToLocalFolder } from "@/lib/offline/udhari-backup";
import { useTranslation } from "@/lib/i18n";

interface ChatMessage {
  id: string;
  type: string;
  amountPaise: number;
  notes: string | null;
  createdAt: string;
  paymentMethod: string | null;
  receiptNumber: string | null;
  verificationStatus: string | null;
}

interface ChatThreadData {
  vendorName: string;
  customer: {
    id: string;
    name: string;
    phone: string;
    creditLimitPaise: number;
    selfServiceToken: string;
  };
  outstandingPaise: number;
  summaries: {
    todayUdhariPaise: number;
    todayPaymentPaise: number;
    monthUdhariPaise: number;
    monthPaymentPaise: number;
  };
  transactions: ChatMessage[];
  permissions: {
    canRecordUdhari: boolean;
    canCollectRepayments: boolean;
  };
}

function formatDateHeading(iso: string): string {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "Today";
  if (d.toDateString() === yesterday.toDateString()) return "Yesterday";
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function CustomerChatThreadPage() {
  const { t } = useTranslation();
  const params = useParams<{ customerId: string }>();
  const [data, setData] = useState<ChatThreadData | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [payMethod, setPayMethod] = useState<"CASH" | "UPI">("CASH");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const loadThread = useCallback(async () => {
    const res = await fetch(`/api/udhari/chat/${params.customerId}`);
    if (res.ok) {
      const json = await res.json();
      setData(json);
    }
  }, [params.customerId]);

  useEffect(() => {
    let active = true;
    fetch(`/api/udhari/chat/${params.customerId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json) setData(json);
      });
    return () => {
      active = false;
    };
  }, [params.customerId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [data?.transactions.length]);

  const sendEntry = async (action: "UDHARI" | "PAYMENT") => {
    const paise = rupeesToPaise(amount);
    if (paise <= 0) {
      setFeedback("Enter a valid amount in ₹.");
      return;
    }

    setSending(true);
    setFeedback("");
    try {
      const res = await fetch(`/api/udhari/chat/${params.customerId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          action === "UDHARI"
            ? {
                action: "UDHARI",
                amountPaise: paise,
                notes: note.trim() || undefined,
                idempotencyKey: crypto.randomUUID(),
              }
            : {
                action: "PAYMENT",
                amountPaise: paise,
                method: payMethod,
                notes: note.trim() || `${payMethod} received`,
                verificationMethod: "NONE",
              }
        ),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback(json.error || "Could not record transaction");
        return;
      }

      setAmount("");
      setNote("");
      if (json.pendingApproval) {
        setFeedback("Sent for owner approval (limit exceeded).");
      }
      await loadThread();

      if (data) {
        syncCustomerTxtToLocalFolder({
          vendorName: data.vendorName,
          customerId: data.customer.id,
          customerName: data.customer.name,
          customerPhone: data.customer.phone,
        });
      }
    } finally {
      setSending(false);
    }
  };

  if (!data) {
    return <div className="p-6 text-sm text-[#6B5B5F]">Loading conversation...</div>;
  }

  let lastDateLabel = "";

  return (
    <div className="flex flex-col h-[calc(100vh-11.5rem)] lg:h-[calc(100vh-7.5rem)] max-w-2xl mx-auto border border-[#E6DFE1] rounded-2xl overflow-hidden bg-[#F8F5F5]">
      {/* WhatsApp-style Chat Header */}
      <div className="bg-[#4B101D] text-white px-4 py-3 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/app/udhari" className="p-1.5 -ml-1.5 rounded-full hover:bg-[#7B1E32]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="min-w-0">
            <div className="font-bold text-sm truncate">{data.customer.name}</div>
            <div className="text-[11px] text-white/80">{data.customer.phone}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="text-right mr-1">
            <div className="text-[10px] text-white/75 uppercase">Balance</div>
            <div className="font-bold text-sm">
              {data.outstandingPaise > 0
                ? `${formatPaise(data.outstandingPaise)} Due`
                : "₹0 Settled"}
            </div>
          </div>
          <a
            href={`/api/udhari/chat/${data.customer.id}/export`}
            title="Download WhatsApp-style .txt backup"
            className="p-2 rounded-lg bg-[#7B1E32] hover:bg-[#3B0C16]"
          >
            <Download className="w-4 h-4" />
          </a>
          <Link
            href={`/c/${data.customer.selfServiceToken}`}
            target="_blank"
            title="Customer Self-Service Link"
            className="p-2 rounded-lg bg-[#7B1E32] hover:bg-[#3B0C16]"
          >
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Daily & Monthly Quick Summary Strip */}
      <div className="bg-white border-b border-[#E6DFE1] px-4 py-2 flex flex-wrap justify-between gap-2 text-[11px] text-[#6B5B5F] shrink-0">
        <span>
          Today: <strong className="text-[#4B101D]">+{formatPaise(data.summaries.todayUdhariPaise)}</strong>{" "}
          / <strong className="text-green-700">-{formatPaise(data.summaries.todayPaymentPaise)}</strong>
        </span>
        <span>
          This Month: <strong className="text-[#4B101D]">+{formatPaise(data.summaries.monthUdhariPaise)}</strong>{" "}
          / <strong className="text-green-700">-{formatPaise(data.summaries.monthPaymentPaise)}</strong>
        </span>
      </div>

      {/* Chat Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {data.transactions.length === 0 ? (
          <div className="text-center text-xs text-[#6B5B5F] py-10">
            No transactions yet. Enter an amount below and tap <strong>Give Udhari</strong>.
          </div>
        ) : (
          data.transactions.map((tx) => {
            const dateLabel = formatDateHeading(tx.createdAt);
            const showDivider = dateLabel !== lastDateLabel;
            lastDateLabel = dateLabel;
            const isPayment = tx.type === "REPAYMENT" || tx.type === "CREDIT_REVERSAL";

            return (
              <React.Fragment key={tx.id}>
                {showDivider && (
                  <div className="flex justify-center my-2">
                    <span className="px-3 py-0.5 rounded-full bg-white border border-[#E6DFE1] text-[11px] font-medium text-[#6B5B5F]">
                      {t(dateLabel)}
                    </span>
                  </div>
                )}

                <div className={`flex ${isPayment ? "justify-start" : "justify-end"}`}>
                  <div
                    className={`max-w-[80%] rounded-2xl px-3.5 py-2.5 shadow-xs border ${
                      isPayment
                        ? "bg-green-50 border-green-200 rounded-tl-xs"
                        : "bg-white border-[#E6DFE1] rounded-tr-xs"
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <span
                        className={`text-base font-bold ${
                          isPayment ? "text-green-800" : "text-[#4B101D]"
                        }`}
                      >
                        {isPayment ? "✓ Paid " : ""}
                        {formatPaise(tx.amountPaise)}
                      </span>
                      <span className="text-[10px] text-[#6B5B5F]">
                        {new Date(tx.createdAt).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    {tx.notes && <div className="text-xs text-[#211A1C] mt-0.5">{tx.notes}</div>}
                    {tx.receiptNumber && (
                      <div className="text-[10px] text-green-700 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> {tx.paymentMethod} • {tx.receiptNumber}
                      </div>
                    )}
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Bottom WhatsApp-Style Composer */}
      <div className="bg-white border-t border-[#E6DFE1] p-3 space-y-2 shrink-0">
        {feedback && <div className="text-xs text-[#4B101D] font-medium">{feedback}</div>}

        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            placeholder="₹ Amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-32 px-3 py-2.5 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] text-base font-bold text-[#4B101D] focus:bg-white focus:outline-none focus:border-[#4B101D]"
          />
          <input
            type="text"
            placeholder="Note (e.g. 2 chai + 1 biscuit)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="flex-1 px-3 py-2.5 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] text-sm focus:bg-white focus:outline-none focus:border-[#4B101D]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={sending || !data.permissions.canRecordUdhari}
            onClick={() => sendEntry("UDHARI")}
            className="py-3 rounded-xl bg-[#4B101D] text-white font-bold text-sm hover:bg-[#3B0C16] disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
          >
            <PlusCircle className="w-4 h-4" /> Give Udhari
          </button>

          <div className="flex gap-1.5">
            <select
              value={payMethod}
              onChange={(e) => setPayMethod(e.target.value as "CASH" | "UPI")}
              className="px-2 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] text-xs font-semibold"
            >
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
            </select>
            <button
              type="button"
              disabled={sending || !data.permissions.canCollectRepayments}
              onClick={() => sendEntry("PAYMENT")}
              className="flex-1 py-3 rounded-xl bg-green-700 text-white font-bold text-sm hover:bg-green-800 disabled:opacity-40 inline-flex items-center justify-center gap-1.5"
            >
              <Wallet className="w-4 h-4" /> Got Payment
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
