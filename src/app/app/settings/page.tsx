"use client";

import React, { useEffect, useState } from "react";
import { Settings } from "lucide-react";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { useTranslation } from "@/lib/i18n";

export default function VendorSettingsPage() {
  const { t } = useTranslation();
  const [udhariMode, setUdhariMode] = useState("AUTO_WITHIN_LIMIT");
  const [requireShift, setRequireShift] = useState(false);
  const [offlineUdhari, setOfflineUdhari] = useState(false);
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    fetch("/api/vendor/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.vendor) {
          setUdhariMode(json.vendor.udhariApprovalMode);
          setRequireShift(json.vendor.requireActiveShiftForSales);
          setOfflineUdhari(json.vendor.offlineUdhariEnabled);
        }
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/vendor/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        udhariApprovalMode: udhariMode,
        requireActiveShiftForSales: requireShift,
        offlineUdhariEnabled: offlineUdhari,
        ...(pin.length >= 4 ? { vendorVerificationPin: pin } : {}),
      }),
    });
    if (res.ok) {
      setPin("");
      setMsg(t("Settings updated."));
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 data-tour-target="settings-page" className="text-xl font-bold flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#4B101D]" /> {t("Shop Settings")}
        </h1>
        <p className="text-xs text-[#6B5B5F]">
          {t("Configure Udhari approval rules, shift enforcement, and verification PIN.")}
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-sm text-[#4B101D]">
          {msg}
        </div>
      )}

      <form onSubmit={handleSave} className="p-5 rounded-xl border border-[#E6DFE1] space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">{t("Udhari Approval Mode")}</label>
          <select
            value={udhariMode}
            onChange={(e) => setUdhariMode(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm bg-white"
          >
            <option value="AUTO_WITHIN_LIMIT">{t("Auto-approve within limits")}</option>
            <option value="ABOVE_THRESHOLD">{t("Require approval above threshold")}</option>
            <option value="EVERY_CREDIT_SALE">{t("Require approval for every credit sale")}</option>
          </select>
        </div>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={requireShift}
            onChange={(e) => setRequireShift(e.target.checked)}
            className="accent-[#4B101D]"
          />
          {t("Require active shift before employees can record sales")}
        </label>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={offlineUdhari}
            onChange={(e) => setOfflineUdhari(e.target.checked)}
            className="accent-[#4B101D]"
          />
          {t("Allow offline Udhari (restricted by default)")}
        </label>

        <div>
          <label className="block text-sm font-medium mb-1">
            {t("Vendor Verification PIN (4–8 digits, optional)")}
          </label>
          <PasswordInput
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder={t("Leave blank to keep existing")}
            className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
        >
          {t("Save Settings")}
        </button>
      </form>
    </div>
  );
}
