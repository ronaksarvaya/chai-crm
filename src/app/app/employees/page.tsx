"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Users } from "lucide-react";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { translateInterfaceMessage, useTranslation } from "@/lib/i18n";

interface EmployeeRow {
  id: string;
  displayName: string;
  phone: string;
  active: boolean;
  creditPermission: {
    canRecordUdhari: boolean;
    canCreateCustomers: boolean;
    canCollectRepayments: boolean;
    canViewCustomerBalances: boolean;
    canEditCustomerDetails: boolean;
    canRequestCreditReversal: boolean;
    employeeCreditLimitType: string;
    employeeCreditLimitPaise: number | null;
  } | null;
}

export default function EmployeesPage() {
  const { t, locale } = useTranslation();
  const [employees, setEmployees] = useState<EmployeeRow[]>([]);
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  const loadEmployees = useCallback(async () => {
    const res = await fetch("/api/vendor/employees");
    if (res.ok) {
      setEmployees((await res.json()).employees ?? []);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadEmployees(), 0);
    return () => window.clearTimeout(timer);
  }, [loadEmployees]);

  const addEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg("");
    const res = await fetch("/api/vendor/employees", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ displayName, phone, password }),
    });
    const json = await res.json();
    if (!res.ok) {
      setMsg(json.error ? translateInterfaceMessage(json.error, locale) : t("Failed to add employee"));
      return;
    }
    setDisplayName("");
    setPhone("");
    setPassword("");
    setMsg(t("Employee added with default Udhari access OFF."));
    await loadEmployees();
  };

  const updatePerm = async (
    empId: string,
    patch: Record<string, boolean | string | number | null>
  ) => {
    await fetch(`/api/vendor/employees/${empId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ creditPermission: patch }),
    });
    await loadEmployees();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 data-tour-target="employee-management" className="text-xl font-bold">{t("Employees & Udhari Permissions")}</h1>
        <p className="text-xs text-[#6B5B5F]">
          {t("New employees start with Udhari permissions OFF. Configure per-employee credit caps below.")}
        </p>
      </div>

      {msg && (
        <div className="p-3 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-sm text-[#4B101D]">
          {msg}
        </div>
      )}

      <form
        onSubmit={addEmployee}
        className="p-4 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] grid sm:grid-cols-4 gap-3"
      >
        <input
          type="text"
          required
          placeholder={t("Employee Name")}
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
        />
        <input
          type="tel"
          required
          placeholder={t("Phone")}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
        />
        <PasswordInput
          required
          minLength={6}
          placeholder={t("Password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] bg-white text-sm"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
        >
          {t("Add Employee")}
        </button>
      </form>

      <div className="space-y-3">
        {employees.map((emp) => {
          const perm = emp.creditPermission;
          return (
            <div key={emp.id} className="p-4 rounded-xl border border-[#E6DFE1] bg-white space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#4B101D]" />
                  <span className="font-semibold text-sm">{emp.displayName}</span>
                  <span className="text-xs text-[#6B5B5F]">({emp.phone})</span>
                </div>
                <select
                  value={perm?.employeeCreditLimitType ?? "NONE_NA"}
                  onChange={(e) =>
                    updatePerm(emp.id, {
                      employeeCreditLimitType: e.target.value,
                      employeeCreditLimitPaise:
                        e.target.value === "CUSTOM" ? 25000 : null,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E6DFE1] text-xs bg-[#F8F5F5]"
                >
                  <option value="NONE_NA">{t("Credit Cap: N/A")}</option>
                  <option value="FIXED_50">{t("Credit Cap: ₹50")}</option>
                  <option value="FIXED_100">{t("Credit Cap: ₹100")}</option>
                  <option value="FIXED_200">{t("Credit Cap: ₹200")}</option>
                  <option value="FIXED_500">{t("Credit Cap: ₹500")}</option>
                  <option value="FIXED_1000">{t("Credit Cap: ₹1,000")}</option>
                  <option value="CUSTOM">{t("Credit Cap: Custom (₹250)")}</option>
                </select>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {(
                  [
                    ["canRecordUdhari", "Record Udhari"],
                    ["canCreateCustomers", "Create Customers"],
                    ["canCollectRepayments", "Collect Repayments"],
                    ["canViewCustomerBalances", "View Balances"],
                    ["canEditCustomerDetails", "Edit Customers"],
                    ["canRequestCreditReversal", "Request Reversal"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(perm?.[key])}
                      onChange={(e) => updatePerm(emp.id, { [key]: e.target.checked })}
                      className="accent-[#4B101D]"
                    />
                    <span>{t(label)}</span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
