"use client";

import React from "react";
import { BarChart3, Building2, FileSpreadsheet, ShieldAlert } from "lucide-react";
import { AppShell, type NavItem } from "./ui/AppShell";

export function AdminAppShellClient({
  userName,
  children,
}: {
  userName: string;
  children: React.ReactNode;
}) {
  const navItems: NavItem[] = [
    { href: "/admin", label: "Platform Analytics", icon: BarChart3 },
    { href: "/admin/vendors", label: "Vendors", icon: Building2 },
    { href: "/admin/explorer", label: "Data Explorer", icon: FileSpreadsheet },
    { href: "/admin/audit-logs", label: "Audit Logs", icon: ShieldAlert },
  ];

  return (
    <AppShell
      title="CHAI CRM ADMIN"
      subtitle="Platform Control"
      userName={userName}
      roleLabel="Super Admin"
      navItems={navItems}
    >
      {children}
    </AppShell>
  );
}
