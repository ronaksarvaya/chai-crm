"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  type ColumnDef,
} from "@tanstack/react-table";
import { Download, Search } from "lucide-react";

const VIEWS = [
  "vendors",
  "employees",
  "products",
  "sales",
  "customers",
  "credit_transactions",
  "repayments",
  "payment_allocations",
  "disputes",
  "stock_receipts",
  "stock_movements",
  "attendance",
  "cash_custody",
  "cash_handovers",
  "audit_logs",
] as const;

export default function AdminExplorerPage() {
  const [view, setView] = useState<string>("sales");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [hiddenCols, setHiddenCols] = useState<Record<string, boolean>>({});

  const loadData = useCallback(async () => {
    const params = new URLSearchParams({
      view,
      page: String(page),
      pageSize: "25",
      ...(search ? { search } : {}),
    });
    const res = await fetch(`/api/admin/explorer?${params.toString()}`);
    if (res.ok) {
      const json = await res.json();
      setRows(json.rows ?? []);
      setTotal(json.total ?? 0);
      setTotalPages(Math.max(1, json.totalPages ?? 1));
    }
  }, [view, page, search]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allKeys = useMemo(() => {
    if (rows.length === 0) return [];
    return Object.keys(rows[0]);
  }, [rows]);

  const columns = useMemo<ColumnDef<Record<string, unknown>>[]>(() => {
    return allKeys
      .filter((k) => !hiddenCols[k])
      .map((key) => ({
        accessorKey: key,
        header: key,
        cell: (info) => {
          const val = info.getValue();
          if (val === null || val === undefined) return "—";
          return String(val);
        },
      }));
  }, [allKeys, hiddenCols]);

  const table = useReactTable({
    data: rows,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  const exportUrl = (format: "csv" | "xlsx") =>
    `/api/admin/explorer?view=${encodeURIComponent(view)}&format=${format}&search=${encodeURIComponent(search)}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Spreadsheet Data Explorer</h1>
          <p className="text-xs text-[#6B5B5F]">
            Server-side paginated & filtered access across all platform tables ({total} records).
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href={exportUrl("csv")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E6DFE1] text-xs font-semibold hover:bg-[#F8F5F5]"
          >
            <Download className="w-3.5 h-3.5" /> CSV
          </a>
          <a
            href={exportUrl("xlsx")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#4B101D] text-white text-xs font-semibold"
          >
            <Download className="w-3.5 h-3.5" /> XLSX
          </a>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <select
          value={view}
          onChange={(e) => {
            setView(e.target.value);
            setPage(1);
            setHiddenCols({});
          }}
          className="px-3 py-2 rounded-lg border border-[#E6DFE1] text-sm bg-white font-medium"
        >
          {VIEWS.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#6B5B5F] absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-[#E6DFE1] text-sm"
          />
        </div>
      </div>

      {allKeys.length > 0 && (
        <div className="flex flex-wrap gap-2 text-[11px]">
          <span className="text-[#6B5B5F] font-medium">Columns:</span>
          {allKeys.map((k) => (
            <label key={k} className="inline-flex items-center gap-1 cursor-pointer">
              <input
                type="checkbox"
                checked={!hiddenCols[k]}
                onChange={(e) =>
                  setHiddenCols((prev) => ({ ...prev, [k]: !e.target.checked }))
                }
                className="accent-[#4B101D]"
              />
              {k}
            </label>
          ))}
        </div>
      )}

      <div className="border border-[#E6DFE1] rounded-xl overflow-x-auto bg-white">
        <table className="w-full text-xs text-left">
          <thead className="bg-[#F8F5F5] border-b border-[#E6DFE1]">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => (
                  <th key={h.id} className="p-2.5 font-semibold whitespace-nowrap">
                    {flexRender(h.column.columnDef.header, h.getContext())}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={Math.max(1, columns.length)} className="p-6 text-center text-[#6B5B5F]">
                  No records found.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr key={row.id} className="border-b border-[#E6DFE1] last:border-0 hover:bg-[#F8F5F5]/50">
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="p-2.5 whitespace-nowrap max-w-[240px] truncate">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs">
        <span className="text-[#6B5B5F]">
          Page {page} of {totalPages}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="px-3 py-1.5 rounded border border-[#E6DFE1] disabled:opacity-40"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="px-3 py-1.5 rounded border border-[#E6DFE1] disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
