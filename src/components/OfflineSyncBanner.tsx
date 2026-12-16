"use client";

import React, { useEffect, useState, useCallback } from "react";
import { RefreshCw, WifiOff, CloudUpload } from "lucide-react";
import { getPendingOfflineSales, updateOfflineSaleStatus } from "@/lib/offline/indexeddb";
import { useTranslation } from "@/lib/i18n";

export function OfflineSyncBanner({ onSynced }: { onSynced?: () => void }) {
  const { t, locale } = useTranslation();
  const [online, setOnline] = useState(true);
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const refreshPending = useCallback(async () => {
    try {
      const pending = await getPendingOfflineSales();
      setPendingCount(pending.length);
    } catch {
      // ignore in SSR/private mode
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (!navigator.onLine) return;
    const pending = await getPendingOfflineSales();
    if (pending.length === 0) return;

    setSyncing(true);
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          events: pending.map((e) => ({
            idempotencyKey: e.idempotencyKey,
            eventType: "SALE",
            clientTimestamp: e.clientTimestamp,
            payload: {
              items: e.items,
              payments: e.payments,
              customerId: e.customerId ?? null,
            },
          })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        for (const r of data.results ?? []) {
          if (r.status === "PROCESSED") {
            await updateOfflineSaleStatus(r.idempotencyKey, "SYNCED");
          } else {
            await updateOfflineSaleStatus(r.idempotencyKey, "FAILED", r.error);
          }
        }
        await refreshPending();
        onSynced?.();
      }
    } finally {
      setSyncing(false);
    }
  }, [onSynced, refreshPending]);

  useEffect(() => {
    const onlineTimer = window.setTimeout(() => setOnline(navigator.onLine), 0);
    const pendingTimer = window.setTimeout(() => void refreshPending(), 0);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const handleOnline = () => {
      setOnline(true);
      syncNow();
    };
    const handleOffline = () => setOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    const timer = setInterval(refreshPending, 5000);

    return () => {
      window.clearTimeout(onlineTimer);
      window.clearTimeout(pendingTimer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearInterval(timer);
    };
  }, [refreshPending, syncNow]);

  if (online && pendingCount === 0) return null;

  return (
    <div
      className={`px-4 py-2 text-xs font-medium flex items-center justify-between gap-3 ${
        !online ? "bg-[#4B101D] text-white" : "bg-[#F8F5F5] text-[#4B101D] border-b border-[#E6DFE1]"
      }`}
    >
      <div className="flex items-center gap-2">
        {!online ? <WifiOff className="w-4 h-4" /> : <CloudUpload className="w-4 h-4" />}
        <span>
          {!online
            ? `${t("Offline Mode")} — ${pendingCount} ${locale === "hi" ? "लंबित लेन-देन स्थानीय रूप से सहेजे गए" : locale === "mr" ? "प्रलंबित व्यवहार स्थानिकरित्या जतन" : locale === "gu" ? "બાકી વ્યવહારો સ્થાનિક રીતે સાચવાયા" : "pending transaction(s) saved locally"}`
            : `${pendingCount} ${locale === "hi" ? "ऑफलाइन लेन-देन सिंक होने की प्रतीक्षा में" : locale === "mr" ? "ऑफलाइन व्यवहार सिंक होण्याच्या प्रतीक्षेत" : locale === "gu" ? "ઑફલાઇન વ્યવહારો સિંક થવાની રાહમાં" : "offline transaction(s) waiting to sync"}`}
        </span>
      </div>
      {online && pendingCount > 0 && (
        <button
          type="button"
          onClick={syncNow}
          disabled={syncing}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#4B101D] text-white hover:bg-[#3B0C16] disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
          {syncing ? t("Syncing...") : t("Sync Now")}
        </button>
      )}
    </div>
  );
}
