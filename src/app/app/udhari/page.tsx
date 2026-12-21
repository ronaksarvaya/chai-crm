"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { BookOpen, CheckCircle2, QrCode, ShieldCheck, UserPlus } from "lucide-react";
import QRCode from "qrcode";
import { formatPaise, rupeesToPaise } from "@/lib/format";
import { translateInterfaceMessage, useTranslation } from "@/lib/i18n";
import { WhatsAppUdhariView } from "@/components/udhari/WhatsAppUdhariView";

interface Customer {
  id: string;
  name: string;
  phone: string;
  creditLimitPaise: number;
  selfServiceToken: string;
  creditAccount?: { cachedBalancePaise: number } | null;
}

interface Approval {
  id: string;
  amountPaise: number;
  reason: string;
  status: string;
  sale: {
    employee: { displayName: string };
    customer: { name: string } | null;
  };
}

interface Dispute {
  id: string;
  claimedAmountPaise: number;
  paymentMethod: string;
  customerStatement: string;
  status: string;
  customer: { name: string; phone: string };
}

export default function UdhariPage() {
  const [interfaceMode, setInterfaceMode] = useState<"CLASSIC" | "WHATSAPP_CHAT" | null>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        setInterfaceMode(json?.vendor?.udhariInterfaceMode ?? "WHATSAPP_CHAT");
      })
      .catch(() => setInterfaceMode("WHATSAPP_CHAT"));
  }, []);

  if (!interfaceMode) {
    return <div className="p-6 text-sm text-[#6B5B5F]">Loading Udhari...</div>;
  }

  if (interfaceMode === "WHATSAPP_CHAT") {
    return <WhatsAppUdhariView />;
  }

  return <ClassicUdhariView />;
}

function ClassicUdhariView() {
  const { t, locale } = useTranslation();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [cName, setCName] = useState("");
  const [cPhone, setCPhone] = useState("");
  const [cLimit, setCLimit] = useState("500");
  const [repayCustId, setRepayCustId] = useState("");
  const [repayAmt, setRepayAmt] = useState("");
  const [repayMethod, setRepayMethod] = useState<"CASH" | "UPI" | "OTHER">("CASH");
  const [verifyMethod, setVerifyMethod] = useState<"NONE" | "OTP" | "CUSTOMER_QR" | "VENDOR_PIN">("OTP");
  const [challenge, setChallenge] = useState<{
    paymentId: string;
    otp?: string;
    confirmToken?: string;
    qrDataUrl?: string;
  } | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [msg, setMsg] = useState("");

  const loadData = useCallback(async () => {
    const [cRes, aRes, dRes] = await Promise.all([
      fetch("/api/customers"),
      fetch("/api/udhari/approvals"),
      fetch("/api/disputes"),
    ]);
    if (cRes.ok) setCustomers((await cRes.json()).customers ?? []);
    if (aRes.ok) setApprovals((await aRes.json()).approvals ?? []);
    if (dRes.ok) setDisputes((await dRes.json()).disputes ?? []);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadData(), 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const createCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: cName,
        phone: cPhone,
        creditLimitPaise: rupeesToPaise(cLimit || 500),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error ? translateInterfaceMessage(json.error, locale) : t("Failed to add customer"));
      return;
    }
    setCName("");
    setCPhone("");
    setMsg(t("Customer created."));
    await loadData();
  };

  const collectRepayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    setChallenge(null);
    const res = await fetch("/api/repayments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: repayCustId,
        amountPaise: rupeesToPaise(repayAmt),
        method: repayMethod,
        verificationMethod: verifyMethod,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error ? translateInterfaceMessage(json.error, locale) : t("Repayment failed"));
      return;
    }
    setRepayAmt("");
    if (json.verification) {
      let qrDataUrl: string | undefined;
      if (json.verification.confirmToken) {
        const confirmUrl = `${window.location.origin}/c/verify?token=${json.verification.confirmToken}`;
        qrDataUrl = await QRCode.toDataURL(confirmUrl);
      }
      setChallenge({
        paymentId: json.payment.id,
        otp: json.verification.otpForCustomerDelivery,
        confirmToken: json.verification.confirmToken,
        qrDataUrl,
      });
    }
    setMsg(t("Repayment recorded ({{receipt}}).", { receipt: json.payment.receiptNumber }));
    await loadData();
  };

  const confirmOtp = async () => {
    if (!challenge) return;
    const res = await fetch("/api/verifications/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        paymentId: challenge.paymentId,
        otp: otpInput || undefined,
        confirmToken: challenge.confirmToken || undefined,
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error ? translateInterfaceMessage(json.error, locale) : t("Verification failed"));
      return;
    }
    setChallenge(null);
    setOtpInput("");
    setMsg(t("Payment marked as Customer Acknowledged!"));
    await loadData();
  };

  const reviewApproval = async (approvalId: string, decision: "APPROVED" | "REJECTED") => {
    await fetch("/api/udhari/approvals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ approvalId, decision }),
    });
    await loadData();
  };

  const resolveDispute = async (disputeId: string, status: "RESOLVED_VALID" | "RESOLVED_REJECTED") => {
    await fetch("/api/disputes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        disputeId,
        status,
        resolution: status === "RESOLVED_VALID" ? "Verified and reconciled" : "No payment found",
      }),
    });
    await loadData();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 data-tour-target="udhari-ledger" className="text-xl font-bold">{t("Udhari / Khata & Repayments")}</h1>
        <p className="text-xs text-[#6B5B5F]">
          {t("Customer credit ledgers, repayments with customer verification, approvals, and disputes.")}
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-sm text-[#4B101D]">
          {msg}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-4">
        <form
          onSubmit={collectRepayment}
          className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] space-y-3"
        >
          <h2 className="font-semibold text-sm flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#4B101D]" /> {t("Collect Repayment")}
          </h2>
          <select
            required
            value={repayCustId}
            onChange={(e) => setRepayCustId(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          >
            <option value="">{t("-- Select Customer --")}</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.phone}) — {t("Due:")} {formatPaise(c.creditAccount?.cachedBalancePaise ?? 0)}
              </option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="number"
              required
              min="1"
              placeholder={t("Amount ₹")}
              value={repayAmt}
              onChange={(e) => setRepayAmt(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            />
            <select
              value={repayMethod}
              onChange={(e) => setRepayMethod(e.target.value as "CASH" | "UPI" | "OTHER")}
              className="px-2 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            >
              <option value="CASH">{t("Cash")}</option>
              <option value="UPI">{t("UPI")}</option>
              <option value="OTHER">{t("Other")}</option>
            </select>
            <select
              value={verifyMethod}
              onChange={(e) =>
                setVerifyMethod(e.target.value as "NONE" | "OTP" | "CUSTOMER_QR" | "VENDOR_PIN")
              }
              className="px-2 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            >
              <option value="OTP">{t("OTP Verify")}</option>
              <option value="CUSTOMER_QR">{t("Customer QR")}</option>
              <option value="VENDOR_PIN">{t("Vendor PIN")}</option>
              <option value="NONE">{t("No Verify")}</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
          >
            {t("Record Repayment")}
          </button>

          {challenge && (
            <div className="p-3 rounded-lg bg-white border border-[#4B101D] space-y-2 text-xs">
              <div className="font-bold text-[#4B101D]">{t("Customer Acknowledgement Pending")}</div>
              {challenge.otp && (
                <div>
                  {t("Customer OTP (send to customer):")} <strong>{challenge.otp}</strong>
                </div>
              )}
              {challenge.qrDataUrl && (
                <div className="flex items-center gap-3">
                  <img src={challenge.qrDataUrl} alt={t("Customer QR")} className="w-24 h-24 border" />
                  <span className="text-[#6B5B5F]">
                    <QrCode className="w-4 h-4 inline mr-1" />
                    {t("Customer scans QR to confirm payment.")}
                  </span>
                </div>
              )}
              <div className="flex gap-2">
                {challenge.otp && (
                  <input
                    type="text"
                    placeholder={t("Enter OTP")}
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="px-2 py-1.5 rounded border border-[#E6DFE1] flex-1"
                  />
                )}
                <button
                  type="button"
                  onClick={confirmOtp}
                  className="px-3 py-1.5 rounded bg-[#4B101D] text-white font-semibold"
                >
                  {t("Verify Acknowledgement")}
                </button>
              </div>
            </div>
          )}
        </form>

        <form
          onSubmit={createCustomer}
          className="p-4 rounded-xl border border-[#E6DFE1] bg-white space-y-3 h-fit"
        >
          <h2 className="font-semibold text-sm flex items-center gap-1.5">
            <UserPlus className="w-4 h-4 text-[#4B101D]" /> {t("Add Customer")}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              required
              placeholder={t("Customer Name")}
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
            />
            <input
              type="tel"
              required
              placeholder={t("Phone")}
              value={cPhone}
              onChange={(e) => setCPhone(e.target.value)}
              className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder={t("Credit Limit ₹")}
              value={cLimit}
              onChange={(e) => setCLimit(e.target.value)}
              className="w-36 px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
            />
            <button
              type="submit"
              className="ml-auto px-4 py-2 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
            >
              {t("Create Customer")}
            </button>
          </div>
        </form>
      </div>

      {approvals.filter((a) => a.status === "PENDING").length > 0 && (
        <div className="p-4 rounded-xl border border-amber-200 bg-amber-50 space-y-2">
          <h2 className="font-semibold text-sm text-amber-900">{t("Pending Udhari Approvals")}</h2>
          {approvals
            .filter((a) => a.status === "PENDING")
            .map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-lg bg-white border border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <strong>{a.sale.customer?.name}</strong> — {formatPaise(a.amountPaise)} ({t("by")} {" "}
                  {a.sale.employee.displayName}): {translateInterfaceMessage(a.reason, locale)}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => reviewApproval(a.id, "APPROVED")}
                    className="px-3 py-1 rounded bg-[#4B101D] text-white font-semibold"
                  >
                    {t("Approve")}
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewApproval(a.id, "REJECTED")}
                    className="px-3 py-1 rounded border border-[#E6DFE1]"
                  >
                    {t("Reject")}
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      {disputes.filter((d) => d.status === "OPEN").length > 0 && (
        <div className="p-4 rounded-xl border border-red-200 bg-red-50 space-y-2">
          <h2 className="font-semibold text-sm text-red-900">{t("Open Customer Disputes")}</h2>
          {disputes
            .filter((d) => d.status === "OPEN")
            .map((d) => (
              <div
                key={d.id}
                className="p-3 rounded-lg bg-white border border-red-200 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div>
                  <strong>{d.customer.name}</strong> {t("claimed")} {" "}
                  {formatPaise(d.claimedAmountPaise)} ({t(d.paymentMethod)}): &ldquo;
                  {d.customerStatement}&rdquo;
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => resolveDispute(d.id, "RESOLVED_VALID")}
                    className="px-2.5 py-1 rounded bg-[#4B101D] text-white font-semibold"
                  >
                    {t("Mark Valid")}
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveDispute(d.id, "RESOLVED_REJECTED")}
                    className="px-2.5 py-1 rounded border border-[#E6DFE1]"
                  >
                    {t("Reject")}
                  </button>
                </div>
              </div>
            ))}
        </div>
      )}

      <div className="space-y-2">
        <h2 className="font-semibold text-sm flex items-center gap-1.5">
          <BookOpen className="w-4 h-4 text-[#4B101D]" /> {t("Customer Khata Accounts")}
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {customers.map((c) => (
            <div key={c.id} className="p-4 rounded-xl border border-[#E6DFE1] bg-white space-y-2">
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold text-sm">{c.name}</div>
                  <div className="text-xs text-[#6B5B5F]">{c.phone}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-base text-[#4B101D]">
                    {formatPaise(c.creditAccount?.cachedBalancePaise ?? 0)}
                  </div>
                  <div className="text-[11px] text-[#6B5B5F]">
                    {t("Limit")} {formatPaise(c.creditLimitPaise)}
                  </div>
                </div>
              </div>
              <div className="pt-1 flex items-center justify-between text-xs">
                <Link
                  href={`/c/${c.selfServiceToken}`}
                  target="_blank"
                  className="text-[#4B101D] hover:underline inline-flex items-center gap-1"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" /> {t("Customer Self-Service Link")}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
