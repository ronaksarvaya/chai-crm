"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Calendar,
  Download,
  FolderSync,
  MessageSquare,
  Search,
  Smartphone,
  Upload,
  UserPlus,
  X,
} from "lucide-react";
import { formatPaise, rupeesToPaise } from "@/lib/format";
import {
  isLocalFolderSupported,
  parseVcfContacts,
  pickUdhariBackupFolder,
} from "@/lib/offline/udhari-backup";

interface ChatSummary {
  id: string;
  name: string;
  phone: string;
  outstandingPaise: number;
  lastActivityAt: string;
  lastPreviewText: string;
  lastPreviewType: string | null;
}

interface MonthlyRow {
  customerId: string;
  name: string;
  phone: string;
  openingPaise: number;
  udhariPaise: number;
  paymentsPaise: number;
  closingPaise: number;
}

interface Approval {
  id: string;
  amountPaise: number;
  reason: string;
  status: string;
  sale?: {
    employee: { displayName: string };
    customer: { name: string } | null;
  } | null;
}

interface Dispute {
  id: string;
  claimedAmountPaise: number;
  paymentMethod: string;
  customerStatement: string;
  status: string;
  customer: { name: string; phone: string };
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function WhatsAppUdhariView() {
  const [tab, setTab] = useState<"CHATS" | "MONTHLY" | "APPROVALS" | "DISPUTES">("CHATS");
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [search, setSearch] = useState("");
  const [canCreateCustomers, setCanCreateCustomers] = useState(false);

  // Add / Import Contacts Modal
  const [showImportModal, setShowImportModal] = useState(false);
  const [manualName, setManualName] = useState("");
  const [manualPhone, setManualPhone] = useState("");
  const [manualLimit, setManualLimit] = useState("500");
  const [pendingContacts, setPendingContacts] = useState<
    Array<{ name: string; phone: string; selected: boolean }>
  >([]);
  const [importSource, setImportSource] = useState<"PHONE_PICKER" | "VCF_IMPORT">("PHONE_PICKER");
  const [statusMsg, setStatusMsg] = useState("");

  // Monthly Khata
  const [month, setMonth] = useState(() => new Date().toISOString().slice(0, 7));
  const [monthlyRows, setMonthlyRows] = useState<MonthlyRow[]>([]);
  const [monthlyTotals, setMonthlyTotals] = useState({
    openingPaise: 0,
    udhariPaise: 0,
    paymentsPaise: 0,
    closingPaise: 0,
  });

  // Approvals & Disputes
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [folderConnected, setFolderConnected] = useState(false);

  const loadChats = useCallback(async () => {
    const qs = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : "";
    const res = await fetch(`/api/udhari/chats${qs}`);
    if (res.ok) {
      const json = await res.json();
      setChats(json.chats ?? []);
      setCanCreateCustomers(Boolean(json.permissions?.canCreateCustomers));
    }
  }, [search]);

  const loadExceptions = useCallback(async () => {
    const [aRes, dRes] = await Promise.all([
      fetch("/api/udhari/approvals"),
      fetch("/api/disputes"),
    ]);
    if (aRes.ok) setApprovals((await aRes.json()).approvals ?? []);
    if (dRes.ok) setDisputes((await dRes.json()).disputes ?? []);
  }, []);

  useEffect(() => {
    let active = true;
    const qs = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : "";
    fetch(`/api/udhari/chats${qs}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (active && json) {
          setChats(json.chats ?? []);
          setCanCreateCustomers(Boolean(json.permissions?.canCreateCustomers));
        }
      });
    return () => {
      active = false;
    };
  }, [search]);

  useEffect(() => {
    let active = true;
    if (tab === "MONTHLY") {
      fetch(`/api/udhari/monthly?month=${encodeURIComponent(month)}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((json) => {
          if (active && json) {
            setMonthlyRows(json.rows ?? []);
            setMonthlyTotals(
              json.totals ?? { openingPaise: 0, udhariPaise: 0, paymentsPaise: 0, closingPaise: 0 }
            );
          }
        });
    } else if (tab === "APPROVALS" || tab === "DISPUTES") {
      Promise.all([fetch("/api/udhari/approvals"), fetch("/api/disputes")])
        .then(async ([aRes, dRes]) => {
          if (!active) return;
          if (aRes.ok) setApprovals((await aRes.json()).approvals ?? []);
          if (dRes.ok) setDisputes((await dRes.json()).disputes ?? []);
        });
    }
    return () => {
      active = false;
    };
  }, [tab, month]);

  const handlePhoneContactPicker = async () => {
    setStatusMsg("");
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setStatusMsg(
        "Phone Contact Picker requires HTTPS. Open your HTTPS/Vercel URL or use Upload .vcf below."
      );
      return;
    }

    const nav = navigator as unknown as {
      contacts?: {
        getProperties?: () => Promise<string[]>;
        select: (
          props: string[],
          opts?: { multiple?: boolean }
        ) => Promise<Array<{ name?: string[]; tel?: string[] }>>;
      };
    };

    if (!nav.contacts?.select) {
      setStatusMsg(
        "Direct phone contact picker is only supported on Android Chrome. Use Upload .vcf or Add Manually below."
      );
      return;
    }

    try {
      // Call select() immediately inside user gesture (do NOT await getProperties() before select())
      const picked = await nav.contacts.select(["name", "tel"], { multiple: true });
      const mapped = picked
        .filter((c) => c.tel && c.tel.length > 0)
        .map((c) => ({
          name: c.name?.[0]?.trim() || c.tel![0],
          phone: c.tel![0],
          selected: true,
        }));
      if (mapped.length === 0) {
        setStatusMsg("No contacts with phone numbers were selected.");
        return;
      }
      setImportSource("PHONE_PICKER");
      setPendingContacts(mapped);
    } catch (err) {
      const name = err instanceof Error ? err.name : "";
      const message = err instanceof Error ? err.message : "";
      if (name === "AbortError") {
        setStatusMsg("Contact selection was cancelled.");
      } else if (name === "SecurityError" || name === "NotAllowedError") {
        setStatusMsg(
          "Contacts permission blocked. Enable Contacts for Chrome in Android Settings → Apps → Chrome → Permissions, or use Upload .vcf."
        );
      } else {
        setStatusMsg(
          `Contact picker unavailable on this browser${message ? ` (${message})` : ""}. Export contacts from your Phone Contacts app as .vcf and tap Upload .vcf.`
        );
      }
    }
  };

  const handleVcfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseVcfContacts(text);
    if (parsed.length === 0) {
      setStatusMsg("No valid contacts found in .vcf file.");
      return;
    }
    setImportSource("VCF_IMPORT");
    setPendingContacts(parsed.map((c) => ({ ...c, selected: true })));
  };

  const confirmImport = async () => {
    const selected = pendingContacts.filter((c) => c.selected);
    if (selected.length === 0) return;
    const res = await fetch("/api/customers/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        source: importSource,
        contacts: selected.map((c) => ({ name: c.name, phone: c.phone })),
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setPendingContacts([]);
      setShowImportModal(false);
      setStatusMsg(
        `Imported ${json.importedCount} customer(s). Skipped ${json.skippedDuplicates} duplicate(s).`
      );
      await loadChats();
    } else {
      setStatusMsg(json.error || "Import failed");
    }
  };

  const createManualCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/customers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: manualName,
        phone: manualPhone,
        creditLimitPaise: rupeesToPaise(manualLimit || 500),
      }),
    });
    const json = await res.json();
    if (!res.ok) {
      setStatusMsg(json.error || "Could not create customer");
      return;
    }
    setManualName("");
    setManualPhone("");
    setShowImportModal(false);
    setStatusMsg(`Added ${json.customer.name}.`);
    await loadChats();
  };

  const connectBackupFolder = async () => {
    const ok = await pickUdhariBackupFolder();
    setFolderConnected(ok);
    if (ok) {
      setStatusMsg("Local /Udhari/ backup folder connected. New chat entries will auto-save as .txt.");
    }
  };

  const totalDuePaise = chats.reduce((s, c) => s + Math.max(0, c.outstandingPaise), 0);

  return (
    <div className="space-y-4">
      {/* Header & Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2 text-[#211A1C]">
            <MessageSquare className="w-5 h-5 text-[#4B101D]" /> Udhari Chat
          </h1>
          <p className="text-xs text-[#6B5B5F]">
            Total Receivable: <strong className="text-[#4B101D]">{formatPaise(totalDuePaise)}</strong>{" "}
            across {chats.filter((c) => c.outstandingPaise > 0).length} customer(s)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isLocalFolderSupported() && (
            <button
              type="button"
              onClick={connectBackupFolder}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold border ${
                folderConnected
                  ? "bg-green-50 border-green-300 text-green-800"
                  : "bg-white border-[#E6DFE1] text-[#211A1C] hover:bg-[#F8F5F5]"
              }`}
            >
              <FolderSync className="w-3.5 h-3.5" />
              {folderConnected ? "Folder Sync On" : "Auto-Save .txt Folder"}
            </button>
          )}
          {canCreateCustomers && (
            <button
              type="button"
              onClick={() => setShowImportModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#4B101D] text-white text-xs font-semibold hover:bg-[#3B0C16]"
            >
              <UserPlus className="w-3.5 h-3.5" /> Add / Import Contacts
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-xs text-[#4B101D]">
          {statusMsg}
        </div>
      )}

      {/* Navigation Pills */}
      <div className="flex flex-wrap gap-2 border-b border-[#E6DFE1] pb-2">
        {(
          [
            ["CHATS", "Customer Chats"],
            ["MONTHLY", "Monthly Khata"],
            ["APPROVALS", "Approvals"],
            ["DISPUTES", "Disputes"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
              tab === key
                ? "bg-[#4B101D] text-white"
                : "bg-[#F8F5F5] text-[#211A1C] hover:bg-[#E6DFE1]/60"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: WHATSAPP-STYLE CHAT LIST */}
      {tab === "CHATS" && (
        <div className="space-y-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B5B5F] absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search customer by name or phone..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5] text-sm focus:bg-white focus:outline-none focus:border-[#4B101D]"
            />
          </div>

          <div className="divide-y divide-[#E6DFE1] rounded-xl border border-[#E6DFE1] bg-white overflow-hidden">
            {chats.length === 0 ? (
              <div className="p-8 text-center text-sm text-[#6B5B5F]">
                No customers found. Tap <strong>Add / Import Contacts</strong> to start an Udhari chat.
              </div>
            ) : (
              chats.map((c) => {
                const hasDue = c.outstandingPaise > 0;
                return (
                  <Link
                    key={c.id}
                    href={`/app/udhari/${c.id}`}
                    className="flex items-center gap-3 p-3.5 hover:bg-[#F8F5F5] active:bg-[#F8F5F5] transition-colors"
                  >
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${
                        hasDue
                          ? "bg-[#4B101D] text-white"
                          : "bg-[#F8F5F5] text-[#4B101D] border border-[#E6DFE1]"
                      }`}
                    >
                      {getInitials(c.name)}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-[#211A1C] truncate">
                          {c.name}
                        </span>
                        <span className="text-[11px] text-[#6B5B5F] shrink-0">
                          {new Date(c.lastActivityAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                          })}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <span className="text-xs text-[#6B5B5F] truncate">
                          {c.lastPreviewText}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                            hasDue
                              ? "bg-red-100 text-[#4B101D]"
                              : "bg-green-100 text-green-800"
                          }`}
                        >
                          {hasDue ? `${formatPaise(c.outstandingPaise)} due` : "₹0"}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AUTOMATIC MONTHLY KHATA */}
      {tab === "MONTHLY" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8F5F5] border border-[#E6DFE1]">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#4B101D]" />
              <span className="text-sm font-semibold">Monthly Khata Summary</span>
            </div>
            <input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-[#E6DFE1] bg-white text-sm"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 rounded-xl border border-[#E6DFE1]">
              <div className="text-[11px] text-[#6B5B5F]">Opening Balance</div>
              <div className="text-lg font-bold">{formatPaise(monthlyTotals.openingPaise)}</div>
            </div>
            <div className="p-3 rounded-xl border border-[#E6DFE1]">
              <div className="text-[11px] text-[#6B5B5F]">Udhari Given</div>
              <div className="text-lg font-bold text-[#4B101D]">
                {formatPaise(monthlyTotals.udhariPaise)}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-[#E6DFE1]">
              <div className="text-[11px] text-[#6B5B5F]">Payments Received</div>
              <div className="text-lg font-bold text-green-700">
                {formatPaise(monthlyTotals.paymentsPaise)}
              </div>
            </div>
            <div className="p-3 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
              <div className="text-[11px] text-[#6B5B5F]">Closing Outstanding</div>
              <div className="text-lg font-bold text-[#4B101D]">
                {formatPaise(monthlyTotals.closingPaise)}
              </div>
            </div>
          </div>

          <div className="border border-[#E6DFE1] rounded-xl overflow-x-auto bg-white">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#F8F5F5] border-b border-[#E6DFE1] text-xs">
                <tr>
                  <th className="p-3">Customer</th>
                  <th className="p-3 text-right">Opening</th>
                  <th className="p-3 text-right">Udhari</th>
                  <th className="p-3 text-right">Payments</th>
                  <th className="p-3 text-right">Balance</th>
                  <th className="p-3 text-right">Backup</th>
                </tr>
              </thead>
              <tbody>
                {monthlyRows.map((r) => (
                  <tr key={r.customerId} className="border-b border-[#E6DFE1] last:border-0">
                    <td className="p-3 font-medium">
                      <Link href={`/app/udhari/${r.customerId}`} className="hover:underline text-[#4B101D]">
                        {r.name}
                      </Link>
                      <div className="text-[11px] text-[#6B5B5F]">{r.phone}</div>
                    </td>
                    <td className="p-3 text-right">{formatPaise(r.openingPaise)}</td>
                    <td className="p-3 text-right text-[#4B101D] font-medium">
                      {formatPaise(r.udhariPaise)}
                    </td>
                    <td className="p-3 text-right text-green-700 font-medium">
                      {formatPaise(r.paymentsPaise)}
                    </td>
                    <td className="p-3 text-right font-bold">{formatPaise(r.closingPaise)}</td>
                    <td className="p-3 text-right">
                      <a
                        href={`/api/udhari/chat/${r.customerId}/export`}
                        className="inline-flex items-center gap-1 text-xs text-[#4B101D] hover:underline"
                      >
                        <Download className="w-3.5 h-3.5" /> .txt
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: APPROVALS */}
      {tab === "APPROVALS" && (
        <div className="space-y-2">
          {approvals.filter((a) => a.status === "PENDING").length === 0 ? (
            <p className="text-sm text-[#6B5B5F] p-4 border border-[#E6DFE1] rounded-xl">
              No pending Udhari approvals.
            </p>
          ) : (
            approvals
              .filter((a) => a.status === "PENDING")
              .map((a) => (
                <div
                  key={a.id}
                  className="p-3.5 rounded-xl border border-amber-200 bg-amber-50 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <strong>{a.sale?.customer?.name ?? "Customer"}</strong> —{" "}
                    {formatPaise(a.amountPaise)}: {a.reason}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/udhari/approvals", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ approvalId: a.id, decision: "APPROVED" }),
                        });
                        loadExceptions();
                      }}
                      className="px-3 py-1 rounded bg-[#4B101D] text-white font-semibold"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/udhari/approvals", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ approvalId: a.id, decision: "REJECTED" }),
                        });
                        loadExceptions();
                      }}
                      className="px-3 py-1 rounded border border-[#E6DFE1] bg-white"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {/* TAB 4: DISPUTES */}
      {tab === "DISPUTES" && (
        <div className="space-y-2">
          {disputes.filter((d) => d.status === "OPEN").length === 0 ? (
            <p className="text-sm text-[#6B5B5F] p-4 border border-[#E6DFE1] rounded-xl">
              No open customer disputes.
            </p>
          ) : (
            disputes
              .filter((d) => d.status === "OPEN")
              .map((d) => (
                <div
                  key={d.id}
                  className="p-3.5 rounded-xl border border-red-200 bg-red-50 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <strong>{d.customer.name}</strong> claimed{" "}
                    {formatPaise(d.claimedAmountPaise)} ({d.paymentMethod}): &ldquo;
                    {d.customerStatement}&rdquo;
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/disputes", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            disputeId: d.id,
                            status: "RESOLVED_VALID",
                            resolution: "Verified and reconciled",
                          }),
                        });
                        loadExceptions();
                      }}
                      className="px-2.5 py-1 rounded bg-[#4B101D] text-white font-semibold"
                    >
                      Mark Valid
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/disputes", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            disputeId: d.id,
                            status: "RESOLVED_REJECTED",
                            resolution: "No payment found",
                          }),
                        });
                        loadExceptions();
                      }}
                      className="px-2.5 py-1 rounded border border-[#E6DFE1] bg-white"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {/* ADD / IMPORT CONTACTS MODAL */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-[#E6DFE1] max-w-md w-full p-5 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-base">Add or Import Customers</h2>
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="p-1 rounded hover:bg-[#F8F5F5]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {statusMsg && (
              <div className="p-2.5 rounded-lg bg-[#F8F5F5] border border-[#E6DFE1] text-xs text-[#4B101D]">
                {statusMsg}
              </div>
            )}

            <div className="p-3 rounded-xl bg-[#F8F5F5] border border-[#E6DFE1] space-y-2.5">
              <p className="text-xs text-[#6B5B5F]">
                We only import the contacts you explicitly choose—your phone book is never read
                without permission.
              </p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handlePhoneContactPicker}
                  className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-[#4B101D] text-white text-xs font-semibold"
                >
                  <Smartphone className="w-3.5 h-3.5" /> Phone Contacts
                </button>
                <label className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-[#E6DFE1] bg-white text-xs font-semibold cursor-pointer hover:bg-[#F8F5F5]">
                  <Upload className="w-3.5 h-3.5" /> Upload .vcf
                  <input type="file" accept=".vcf,text/vcard" onChange={handleVcfUpload} className="hidden" />
                </label>
              </div>
            </div>

            {pendingContacts.length > 0 && (
              <div className="space-y-2">
                <div className="text-xs font-semibold">
                  Select contacts to import ({pendingContacts.filter((c) => c.selected).length}):
                </div>
                <div className="max-h-40 overflow-y-auto border border-[#E6DFE1] rounded-lg divide-y divide-[#E6DFE1]">
                  {pendingContacts.map((c, idx) => (
                    <label key={idx} className="flex items-center gap-2 p-2 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={c.selected}
                        onChange={(e) => {
                          const copy = [...pendingContacts];
                          copy[idx] = { ...copy[idx], selected: e.target.checked };
                          setPendingContacts(copy);
                        }}
                        className="accent-[#4B101D]"
                      />
                      <span className="font-medium">{c.name}</span>
                      <span className="text-[#6B5B5F] ml-auto">{c.phone}</span>
                    </label>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={confirmImport}
                  className="w-full py-2 rounded-lg bg-[#4B101D] text-white text-xs font-semibold"
                >
                  Import Selected Contacts
                </button>
              </div>
            )}

            <form onSubmit={createManualCustomer} className="pt-3 border-t border-[#E6DFE1] space-y-2.5">
              <div className="text-xs font-semibold">Or Add Customer Manually</div>
              <input
                type="text"
                required
                placeholder="Customer Name"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={manualPhone}
                  onChange={(e) => setManualPhone(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
                />
                <input
                  type="number"
                  placeholder="Limit ₹ (500)"
                  value={manualLimit}
                  onChange={(e) => setManualLimit(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#211A1C] text-white text-sm font-semibold"
              >
                Create & Open Chat
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
