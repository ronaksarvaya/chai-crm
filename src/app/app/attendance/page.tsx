"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Clock } from "lucide-react";

interface Shift {
  id: string;
  startAt: string;
  endAt: string | null;
  status: string;
  employee: { displayName: string };
}

export default function AttendancePage() {
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [activeShift, setActiveShift] = useState<Shift | null>(null);

  const loadShifts = useCallback(async () => {
    const res = await fetch("/api/attendance/shifts");
    if (res.ok) {
      const json = await res.json();
      setShifts(json.shifts ?? []);
      setActiveShift(json.activeShift ?? null);
    }
  }, []);

  useEffect(() => {
    loadShifts();
  }, [loadShifts]);

  const handleAction = async (action: "START" | "END") => {
    await fetch("/api/attendance/shifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action }),
    });
    await loadShifts();
  };

  const manualClose = async (shiftId: string) => {
    await fetch("/api/attendance/shifts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "MANUAL_CLOSE",
        shiftId,
        reason: "Manual closure by vendor admin",
      }),
    });
    await loadShifts();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 data-tour-target="attendance-shifts" className="text-xl font-bold">Attendance & Shifts</h1>
          <p className="text-xs text-[#6B5B5F]">
            Working hours are tracked via explicit shift start/end events, never login duration.
          </p>
        </div>
        <button
          type="button"
          onClick={() => handleAction(activeShift ? "END" : "START")}
          className="px-4 py-2.5 rounded-lg bg-[#4B101D] text-white text-sm font-semibold"
        >
          {activeShift ? "End Active Shift" : "Start Shift"}
        </button>
      </div>

      <div className="space-y-2">
        {shifts.map((s) => (
          <div
            key={s.id}
            className="p-3.5 rounded-xl border border-[#E6DFE1] flex flex-wrap items-center justify-between gap-2 text-sm"
          >
            <div className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#4B101D]" />
              <div>
                <div className="font-semibold">{s.employee.displayName}</div>
                <div className="text-xs text-[#6B5B5F]">
                  Start: {new Date(s.startAt).toLocaleString()}
                  {s.endAt ? ` • End: ${new Date(s.endAt).toLocaleString()}` : " • In progress"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-full bg-[#F8F5F5] text-xs font-semibold">
                {s.status}
              </span>
              {s.status === "OPEN" && (
                <button
                  type="button"
                  onClick={() => manualClose(s.id)}
                  className="text-xs text-[#4B101D] hover:underline"
                >
                  Manual Close
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
