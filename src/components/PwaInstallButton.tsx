"use client";

import React, { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { useTranslation } from "@/lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window {
    __chaicrmInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function PwaInstallButton({ variant = "header" }: { variant?: "header" | "light" }) {
  const { t } = useTranslation();
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() =>
    typeof window !== "undefined" ? window.__chaicrmInstallPrompt ?? null : null
  );
  const [isInstalled, setIsInstalled] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(display-mode: standalone)").matches
  );
  const [hint, setHint] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      const evt = e as BeforeInstallPromptEvent;
      window.__chaicrmInstallPrompt = evt;
      setDeferredPrompt(evt);
    };

    const onInstallReady = () => {
      if (window.__chaicrmInstallPrompt) {
        setDeferredPrompt(window.__chaicrmInstallPrompt);
      }
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      window.__chaicrmInstallPrompt = null;
      setDeferredPrompt(null);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("chaicrm-install-ready", onInstallReady);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("chaicrm-install-ready", onInstallReady);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (isInstalled) return null;

  const handleInstall = async () => {
    const promptEvent = deferredPrompt || window.__chaicrmInstallPrompt;
    if (promptEvent) {
      await promptEvent.prompt();
      const choice = await promptEvent.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
      window.__chaicrmInstallPrompt = null;
      setDeferredPrompt(null);
      return;
    }

    const isInsecureLan =
      window.location.protocol === "http:" &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1";

    if (isInsecureLan) {
      setHint(
        "PWA install on mobile requires HTTPS (open your Vercel or HTTPS tunnel URL to install with 1 tap)."
      );
    } else {
      setHint(t("Open browser menu (⋮ or Share) and tap 'Install app' / 'Add to Home Screen'."));
    }
    setTimeout(() => setHint(""), 6000);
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
        <div className="absolute right-0 top-full mt-2 w-72 p-2.5 rounded-lg bg-[#211A1C] text-white text-[11px] shadow-lg z-50">
          {hint}
        </div>
      )}
    </div>
  );
}
