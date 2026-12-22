"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Coffee,
  HelpCircle,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  X,
  Bell,
  type LucideIcon,
} from "lucide-react";
import { GuidedTour, type GuidedTourConfig } from "../HowItWorks";
import { OfflineSyncBanner } from "../OfflineSyncBanner";
import { PwaInstallButton } from "../PwaInstallButton";
import { LanguageSwitcher } from "../LanguageSwitcher";
import { I18nProvider, useTranslation } from "@/lib/i18n";

export interface NavItem {
  href: string;
  label: string;
  labelKey?: string;
  icon: LucideIcon;
  tourTarget?: string;
}

function AppShellContent({
  title,
  subtitle,
  userName,
  roleLabel,
  roleLabelKey,
  navItems,
  guidedTour,
  languageConfig,
  mobileNavMode = "DEFAULT",
  children,
}: {
  title: string;
  subtitle?: string;
  userName: string;
  roleLabel: string;
  roleLabelKey?: string;
  navItems: NavItem[];
  guidedTour?: GuidedTourConfig;
  languageConfig?: { userId: string; role: "VENDOR_ADMIN" | "EMPLOYEE" };
  mobileNavMode?: "DEFAULT" | "HOME_AND_UDHARI";
  children: React.ReactNode;
}) {
  const { t } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [tourOpen, setTourOpen] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  const closeTour = () => {
    setTourOpen(false);
    if (guidedTour && pathname !== guidedTour.homePath) router.push(guidedTour.homePath);
  };

  const startTour = () => {
    if (!guidedTour) return;
    setMobileOpen(false);
    setTourOpen(true);
    if (pathname !== guidedTour.homePath) router.push(guidedTour.homePath);
  };

  return (
    <div className="min-h-screen bg-white text-[#211A1C] flex flex-col">
      <OfflineSyncBanner />

      {/* Top Header */}
      <header inert={tourOpen || undefined} aria-hidden={tourOpen || undefined} className="sticky top-0 z-30 bg-[#4B101D] text-white border-b border-[#3B0C16]">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 -ml-2 rounded-md hover:bg-[#7B1E32]"
              aria-label={t("Toggle navigation")}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <Link href={navItems[0]?.href ?? "/app"} className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-white text-[#4B101D] flex items-center justify-center">
                <Coffee className="w-5 h-5" />
              </div>
              <div className="leading-tight">
                <div className="font-bold text-sm tracking-wide">{title}</div>
                {subtitle && <div className="text-[11px] text-[#F8F5F5]/80">{subtitle}</div>}
              </div>
            </Link>
          </div>

          <div className="flex items-center gap-2.5">
            <PwaInstallButton variant="header" />
            {languageConfig && <LanguageSwitcher />}
            {guidedTour && (
              <button
                type="button"
                onClick={startTour}
                data-tour-trigger="true"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#7B1E32] px-2.5 py-1.5 text-xs font-semibold hover:bg-[#3B0C16]"
                title={t("How It Works")}
              >
                <HelpCircle className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t("How It Works")}</span>
              </button>
            )}
            <div className="hidden sm:block text-right leading-tight">
              <div className="text-xs font-semibold">{userName}</div>
              <div className="text-[11px] text-[#F8F5F5]/80">{t(roleLabelKey ?? roleLabel)}</div>
            </div>
            <Link
              href="/app/notifications"
              className="p-2 rounded-md hover:bg-[#7B1E32]"
              title={t("Notifications")}
            >
              <Bell className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#7B1E32] hover:bg-[#3B0C16]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{t("Logout")}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto flex">
        {/* Desktop Sidebar */}
        <aside inert={tourOpen || undefined} aria-hidden={tourOpen || undefined} className="hidden lg:block w-56 shrink-0 border-r border-[#E6DFE1] bg-[#F8F5F5] p-3">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || (item.href !== "/app" && item.href !== "/admin" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-tour-target={item.tourTarget}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#4B101D] text-white"
                      : "text-[#211A1C] hover:bg-white hover:text-[#4B101D]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{t(item.labelKey ?? item.label)}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div className="w-64 bg-[#F8F5F5] border-r border-[#E6DFE1] p-4 space-y-1 overflow-y-auto">
              <div className="pb-3 mb-3 border-b border-[#E6DFE1]">
                <div className="font-semibold text-sm text-[#4B101D]">{userName}</div>
                <div className="text-xs text-[#6B5B5F]">{t(roleLabelKey ?? roleLabel)}</div>
              </div>
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-tour-target={item.tourTarget}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active ? "bg-[#4B101D] text-white" : "text-[#211A1C] hover:bg-white"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{t(item.labelKey ?? item.label)}</span>
                  </Link>
                );
              })}
            </div>
            <div
              className="flex-1 bg-black/40"
              onClick={() => setMobileOpen(false)}
            />
          </div>
        )}

        {/* Main Content */}
        <main
          inert={tourOpen || undefined}
          aria-hidden={tourOpen || undefined}
          className={`flex-1 min-w-0 p-4 sm:p-6 bg-white ${
            mobileNavMode === "HOME_AND_UDHARI" ? "pb-20 lg:pb-6" : ""
          }`}
        >
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation (Vendor & Employee only) */}
      {mobileNavMode === "HOME_AND_UDHARI" && (
        <nav
          inert={tourOpen || undefined}
          aria-hidden={tourOpen || undefined}
          aria-label="Mobile navigation"
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E6DFE1] h-16 px-4 grid grid-cols-3 items-center shadow-[0_-2px_10px_rgba(0,0,0,0.04)]"
        >
          <Link
            href="/app"
            onClick={() => setMobileOpen(false)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-xs font-semibold ${
              pathname === "/app" ? "text-[#4B101D]" : "text-[#6B5B5F]"
            }`}
          >
            <Home className="w-5 h-5" />
            <span>{t("Home")}</span>
          </Link>

          <Link
            href="/app/udhari"
            onClick={() => setMobileOpen(false)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-xs font-semibold ${
              pathname.startsWith("/app/udhari") ? "text-[#4B101D]" : "text-[#6B5B5F]"
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span>{t("Udhari Chat")}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-lg text-xs font-semibold ${
              mobileOpen ? "text-[#4B101D]" : "text-[#6B5B5F]"
            }`}
            aria-label={t("Toggle navigation")}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span>{t("Menu")}</span>
          </button>
        </nav>
      )}
      {guidedTour && <GuidedTour open={tourOpen} config={guidedTour} onClose={closeTour} />}
    </div>
  );
}

type AppShellProps = React.ComponentProps<typeof AppShellContent>;

export function AppShell(props: AppShellProps) {
  const storageKey = props.languageConfig
    ? `chai-crm:language:${props.languageConfig.userId}:${props.languageConfig.role}`
    : undefined;

  return (
    <I18nProvider enabled={Boolean(props.languageConfig)} storageKey={storageKey}>
      <AppShellContent {...props} />
    </I18nProvider>
  );
}
