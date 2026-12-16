"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { AlertTriangle, CheckCircle2, Clock, Coffee, Receipt } from "lucide-react";
import { formatPaise, rupeesToPaise } from "@/lib/format";

interface CustomerPortalData {
  vendor: { businessName: string; phone: string };
  customer: {
    id: string;
    name: string;
    phone: string;
    creditLimitPaise: number;
    outstandingPaise: number;
  };
  creditTransactions: Array<{
    id: string;
    type: string;
    amountPaise: number;
    notes: string | null;
    createdAt: string;
  }>;
  payments: Array<{
    id: string;
    receiptNumber: string;
    amountPaise: number;
    method: string;
    verificationStatus: string;
    createdAt: string;
    employee: { displayName: string } | null;
  }>;
  disputes: Array<{
    id: string;
    claimedAmountPaise: number;
    status: string;
    customerStatement: string;
    resolution: string | null;
    createdAt: string;
  }>;
}

export default function CustomerSelfServicePage() {
  const params = useParams<{ token: string }>();
  const [data, setData] = useState<CustomerPortalData | null>(null);
  const [error, setError] = useState("");
  const [disputeAmount, setDisputeAmount] = useState("");
  const [disputeMethod, setDisputeMethod] = useState<"CASH" | "UPI" | "OTHER">("CASH");
  const [disputeStatement, setDisputeStatement] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState("");

  const loadData = useCallback(async () => {
    try {
      const res = await fetch(`/api/public/customer/${params.token}`);
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Unable to load account");
        return;
      }
      setData(json);
    } catch {
      setError("Network error");
    }
  }, [params.token]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const submitDispute = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmittedMsg("");
    try {
      const res = await fetch(`/api/public/customer/${params.token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          claimedAmountPaise: rupeesToPaise(disputeAmount),
          claimedDate: new Date().toISOString(),
          paymentMethod: disputeMethod,
          customerStatement: disputeStatement,
        }),
      });
      if (res.ok) {
        setDisputeAmount("");
        setDisputeStatement("");
        setSubmittedMsg("Dispute submitted for vendor review. Your balance will be updated after verification.");
        await loadData();
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#F8F5F5] flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-xl border border-[#E6DFE1] max-w-md text-center">
          <AlertTriangle className="w-8 h-8 text-[#4B101D] mx-auto mb-2" />
          <h1 className="font-bold text-lg mb-1">Link Unavailable</h1>
          <p className="text-sm text-[#6B5B5F]">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return <div className="p-8 text-center text-sm text-[#6B5B5F]">Loading Khata account...</div>;
  }

  return (
    <div className="min-h-screen bg-[#F8F5F5] pb-12">
      <header className="bg-[#4B101D] text-white px-4 py-4">
        <div className="max-w-2xl mx-auto flex items-center gap-2.5">
          <Coffee className="w-6 h-6" />
          <div>
            <div className="font-bold text-base">{data.vendor.businessName}</div>
            <div className="text-xs text-white/80">Customer Khata Self-Service</div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 pt-6 space-y-6">
        <div className="bg-white rounded-xl border border-[#E6DFE1] p-5">
          <div className="text-xs text-[#6B5B5F]">Customer Account</div>
          <div className="text-lg font-bold">{data.customer.name}</div>
          <div className="text-xs text-[#6B5B5F] mb-4">{data.customer.phone}</div>
          <div className="p-4 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] flex items-center justify-between">
            <div>
              <div className="text-xs text-[#6B5B5F]">Outstanding Balance</div>
              <div className="text-2xl font-bold text-[#4B101D]">
                {formatPaise(data.customer.outstandingPaise)}
              </div>
            </div>
            <div className="text-right text-xs text-[#6B5B5F]">
              Credit Limit: {formatPaise(data.customer.creditLimitPaise)}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E6DFE1] p-5">
          <h2 className="font-semibold text-base mb-3 flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#4B101D]" />
            Payment Receipts
          </h2>
          {data.payments.length === 0 ? (
            <p className="text-sm text-[#6B5B5F]">No repayments recorded yet.</p>
          ) : (
            <div className="space-y-2.5">
              {data.payments.map((p) => (
                <div
                  key={p.id}
                  className="p-3 rounded-lg border border-[#E6DFE1] flex items-center justify-between text-sm"
                >
                  <div>
                    <div className="font-semibold">{formatPaise(p.amountPaise)} ({p.method})</div>
                    <div className="text-xs text-[#6B5B5F]">
                      {p.receiptNumber} • {new Date(p.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                      p.verificationStatus === "CUSTOMER_ACKNOWLEDGED"
                        ? "bg-green-100 text-green-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {p.verificationStatus === "CUSTOMER_ACKNOWLEDGED" ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Verified
                      </>
                    ) : (
                      <>
                        <Clock className="w-3 h-3" /> {p.verificationStatus.replace(/_/g, " ")}
                      </>
                    )}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-[#E6DFE1] p-5">
          <h2 className="font-semibold text-base mb-2">Report Missing Payment / Dispute</h2>
          <p className="text-xs text-[#6B5B5F] mb-4">
            Paid an employee but your balance did not update? Report it directly to the shop owner.
          </p>
          {submittedMsg && (
            <div className="mb-3 p-3 rounded-lg bg-green-50 border border-green-200 text-xs text-green-800">
              {submittedMsg}
            </div>
          )}
          <form onSubmit={submitDispute} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="1"
                min="1"
                required
                value={disputeAmount}
                onChange={(e) => setDisputeAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
              />
              <select
                value={disputeMethod}
                onChange={(e) => setDisputeMethod(e.target.value as "CASH" | "UPI" | "OTHER")}
                className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm bg-white"
              >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <textarea
              required
              rows={2}
              value={disputeStatement}
              onChange={(e) => setDisputeStatement(e.target.value)}
              placeholder="Example: I paid ₹500 cash today to Raju, but my balance has not changed."
              className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-[#4B101D] text-white font-semibold text-sm hover:bg-[#3B0C16]"
            >
              {submitting ? "Submitting..." : "Submit Dispute to Owner"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
