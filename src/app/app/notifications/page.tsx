"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Bell } from "lucide-react";
import { translateInterfaceMessage, useTranslation } from "@/lib/i18n";

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationsPage() {
  const { t, locale } = useTranslation();
  const [items, setItems] = useState<NotificationRow[]>([]);

  const load = useCallback(async () => {
    const res = await fetch("/api/notifications");
    if (res.ok) {
      setItems((await res.json()).notifications ?? []);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const markAllRead = async () => {
    await fetch("/api/notifications", { method: "PATCH", body: JSON.stringify({}) });
    await load();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#4B101D]" /> {t("Notifications")}
        </h1>
        <button
          type="button"
          onClick={markAllRead}
          className="px-3 py-1.5 rounded-lg border border-[#E6DFE1] text-xs font-medium"
        >
          {t("Mark all read")}
        </button>
      </div>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="text-sm text-[#6B5B5F]">{t("No notifications yet.")}</p>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`p-3.5 rounded-xl border border-[#E6DFE1] ${
                n.isRead ? "bg-white" : "bg-[#F8F5F5]"
              }`}
            >
              <div className="flex justify-between text-xs text-[#6B5B5F] mb-0.5">
                <span className="font-semibold text-[#4B101D]">{t(n.type)}</span>
                <span>{new Date(n.createdAt).toLocaleString()}</span>
              </div>
              <div className="font-semibold text-sm">{translateInterfaceMessage(n.title, locale)}</div>
              <div className="text-xs text-[#6B5B5F]">{translateInterfaceMessage(n.message, locale)}</div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
