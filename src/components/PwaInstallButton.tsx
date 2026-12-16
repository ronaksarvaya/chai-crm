"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function PwaInstallButton({ variant = "header" }: { variant?: "header" | "light" }) {
  const { t } = useTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [hint, setHint] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.matchMedia("(display-mode: standalone)").matches) {
      const timer = window.setTimeout(() => setIsInstalled(true), 0);
      return () => window.clearTimeout(timer);
    }

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleInstall = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setHint(t("Open browser menu (⋮ or Share) and tap 'Install app' / 'Add to Home Screen'."));
      setTimeout(() => setHint(""), 5000);
    }
  };

  return (
    <div className="relative inline-flex items-center">
      <button
        type="button"
        onClick={handleInstall}
        className={
          variant === "light"
            ? "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#4B101D] text-[#4B101D] text-xs font-semibold hover:bg-[#F8F5F5]"
            : "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-white text-[#4B101D] hover:bg-[#F8F5F5]"
        }
        title={t("Install Chai CRM App")}
      >
        <Download className="w-3.5 h-3.5" />
        <span>{t("Install App")}</span>
      </button>
      {hint && (
        <div className="absolute right-0 top-full mt-2 w-64 p-2.5 rounded-lg bg-[#211A1C] text-white text-[11px] shadow-lg z-50">
          {hint}
        </div>
      )}
    </div>
  );
}
