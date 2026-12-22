"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Building2, Plus } from "lucide-react";
import { PasswordInput } from "@/components/ui/PasswordInput";

interface VendorRow {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  status: string;
  udhariInterfaceMode: "CLASSIC" | "WHATSAPP_CHAT";
  createdAt: string;
  _count: { employees: number; products: number; sales: number; customers: number };
}

export default function AdminVendorsPage() {
  const [vendors, setVendors] = useState<VendorRow[]>([]);
  const [form, setForm] = useState({
    businessName: "",
    ownerName: "",
    phone: "",
    email: "",
    address: "",
    password: "",
    udhariInterfaceMode: "WHATSAPP_CHAT" as "CLASSIC" | "WHATSAPP_CHAT",
  });
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/vendors");
    if (res.ok) setVendors((await res.json()).vendors ?? []);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok) {
        setMsg({ type: "err", text: json.error || "Failed to add vendor" });
        return;
      }
      setForm({
        businessName: "",
        ownerName: "",
        phone: "",
        email: "",
        address: "",
        password: "",
        udhariInterfaceMode: "WHATSAPP_CHAT",
      });
      setMsg({ type: "ok", text: `Vendor "${json.vendor.businessName}" created and activated.` });
      await load();
    } finally {
      setSubmitting(false);
    }
  };

  const setStatus = async (vendorId: string, status: "ACTIVE" | "SUSPENDED") => {
    await fetch("/api/admin/vendors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendorId,
        status,
        reason: `Status updated to ${status} by Super Admin`,
      }),
    });
    await load();
  };

  const setInterfaceMode = async (
    vendorId: string,
    udhariInterfaceMode: "CLASSIC" | "WHATSAPP_CHAT"
  ) => {
    await fetch("/api/admin/vendors", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendorId,
        udhariInterfaceMode,
        reason: `Udhari interface switched to ${udhariInterfaceMode} by Super Admin`,
      }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#4B101D]" /> Vendor Management
        </h1>
        <p className="text-xs text-[#6B5B5F]">
          Create new vendor shops or approve/suspend existing accounts. All actions are audited.
        </p>
      </div>

      {msg && (
        <div
          className={`p-3 rounded-lg text-sm border ${
            msg.type === "ok"
              ? "bg-green-50 border-green-200 text-green-800"
              : "bg-red-50 border-red-200 text-red-800"
          }`}
        >
          {msg.text}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] space-y-3"
      >
        <h2 className="font-semibold text-sm flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-[#4B101D]" /> Add New Vendor
        </h2>
        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Business Name *"
            value={form.businessName}
            onChange={(e) => setForm({ ...form, businessName: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          />
          <input
            type="text"
            required
            placeholder="Owner Name *"
            value={form.ownerName}
            onChange={(e) => setForm({ ...form, ownerName: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          />
          <input
            type="tel"
            required
            placeholder="Owner Phone *"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          />
          <input
            type="email"
            placeholder="Email (optional)"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          />
          <input
            type="text"
            required
            placeholder="Business Address *"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          />
          <PasswordInput
            required
            minLength={6}
            placeholder="Initial Password (min 6 chars) *"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-[#6B5B5F]">Udhari Interface:</span>
            {(
              [
                ["WHATSAPP_CHAT", "WhatsApp Chat"],
                ["CLASSIC", "Classic Ledger"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                onClick={() => setForm({ ...form, udhariInterfaceMode: mode })}
                className={`px-3 py-1.5 rounded-lg font-semibold border ${
                  form.udhariInterfaceMode === mode
                    ? "bg-[#4B101D] text-white border-[#4B101D]"
                    : "bg-white text-[#211A1C] border-[#E6DFE1]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-[#4B101D] text-white text-sm font-semibold hover:bg-[#3B0C16] disabled:opacity-50"
          >
            {submitting ? "Creating..." : "Create Vendor"}
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {vendors.map((v) => (
          <div
            key={v.id}
            className="p-4 rounded-xl border border-[#E6DFE1] flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <div className="font-bold text-base">{v.businessName}</div>
              <div className="text-xs text-[#6B5B5F]">
                Owner: {v.ownerName} ({v.phone}) • {v._count.employees} employees •{" "}
                {v._count.sales} sales • {v._count.customers} customers
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div
                className="inline-flex rounded-lg border border-[#E6DFE1] bg-[#F8F5F5] p-0.5 text-[11px]"
                title="Select Udhari interface for this vendor and its employees"
              >
                {(
                  [
                    ["WHATSAPP_CHAT", "WhatsApp UI"],
                    ["CLASSIC", "Classic UI"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setInterfaceMode(v.id, mode)}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors ${
                      v.udhariInterfaceMode === mode
                        ? "bg-[#4B101D] text-white"
                        : "text-[#6B5B5F] hover:text-[#211A1C]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  v.status === "ACTIVE"
                    ? "bg-green-100 text-green-800"
                    : "bg-red-100 text-red-800"
                }`}
              >
                {v.status}
              </span>
              {v.status === "ACTIVE" ? (
                <button
                  type="button"
                  onClick={() => setStatus(v.id, "SUSPENDED")}
                  className="px-3 py-1.5 rounded-lg border border-red-300 text-red-700 text-xs font-semibold"
                >
                  Suspend
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStatus(v.id, "ACTIVE")}
                  className="px-3 py-1.5 rounded-lg bg-[#4B101D] text-white text-xs font-semibold"
                >
                  Approve / Activate
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
