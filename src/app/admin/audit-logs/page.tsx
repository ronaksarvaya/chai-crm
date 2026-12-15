"use client";

import React, { useEffect, useState } from "react";

interface AuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorRole: string;
  metadata: string | null;
  createdAt: string;
  actor: { name: string; phone: string };
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/audit-logs")
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json?.logs) setLogs(json.logs);
      });
  }, []);

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold">Immutable Audit Logs</h1>
      <div className="border border-[#E6DFE1] rounded-xl overflow-x-auto bg-white">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F8F5F5] border-b border-[#E6DFE1]">
            <tr>
              <th className="p-2.5">Timestamp</th>
              <th className="p-2.5">Actor</th>
              <th className="p-2.5">Action</th>
              <th className="p-2.5">Entity</th>
              <th className="p-2.5">Metadata</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l.id} className="border-b border-[#E6DFE1] last:border-0">
                <td className="p-2.5 whitespace-nowrap">
                  {new Date(l.createdAt).toLocaleString()}
                </td>
                <td className="p-2.5">
                  {l.actor.name} ({l.actorRole})
                </td>
                <td className="p-2.5 font-semibold text-[#4B101D]">{l.action}</td>
                <td className="p-2.5">
                  {l.entityType}:{l.entityId.slice(-6)}
                </td>
                <td className="p-2.5 text-[#6B5B5F] max-w-xs truncate">{l.metadata || "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
