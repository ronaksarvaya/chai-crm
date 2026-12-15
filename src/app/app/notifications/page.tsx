"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Bell } from "lucide-react";

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const [items, setItems] = useState<NotificationRow[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/notifications");
    if (res.ok) {
      setItems((await res.json()).notifications ?? []);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const markAllRead = async () => {
    await fetch("/api/notifications", { method: "PATCH", body: JSON.stringify({}) });
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#4B101D]" /> Notifications
        </h1>
        <button
          type="button"
          onClick={markAllRead}
          className="px-3 py-1.5 rounded-lg border border-[#E6DFE1] text-xs font-medium"
        >
          Mark all read
        </button>
      </div>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-[#6B5B5F]">No notifications yet.</p>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-xl border border-[#E6DFE1] ${
                n.isRead ? "bg-white" : "bg-[#F8F5F5]"
              }`}
            >
              <div className="flex justify-between text-xs text-[#6B5B5F] mb-0.5">
                <span className="font-semibold text-[#4B101D]">{n.type}</span>
                <span>{new Date(n.createdAt).toLocaleString()}</span>
              </div>
              <div className="font-semibold text-sm">{n.title}</div>
              <div className="text-xs text-[#6B5B5F]">{n.message}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
