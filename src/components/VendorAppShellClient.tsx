"use client";

import React from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Truck,
  Boxes,
  BookOpen,
  Wallet,
  Clock,
  Users,
  Settings,
  Receipt,
} from "lucide-react";
import type { GuidedTourPermissions } from "./HowItWorks";
import { AppShell, type NavItem } from "./ui/AppShell";

export function VendorAppShellClient({
  businessName,
  userName,
  membershipRole,
  employeePermissions,
  children,
}: {
  businessName: string;
  userName: string;
  membershipRole: "VENDOR_ADMIN" | "EMPLOYEE";
  employeePermissions: GuidedTourPermissions | null;
  children: React.ReactNode;
}) {
  const adminNav: NavItem[] = [
    { href: "/app", label: "Sales Terminal", icon: ShoppingBag, tourTarget: "sales-terminal-nav" },
    { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard, tourTarget: "dashboard-nav" },
    { href: "/app/sales", label: "Sales & Reversals", icon: Receipt, tourTarget: "sales-nav" },
    { href: "/app/products", label: "Products & Recipes", icon: Package, tourTarget: "products-nav" },
    { href: "/app/inward", label: "Inward Receipts", icon: Truck, tourTarget: "inward-nav" },
    { href: "/app/inventory", label: "Inventory Ledger", icon: Boxes, tourTarget: "inventory-nav" },
    { href: "/app/udhari", label: "Udhari / Khata", icon: BookOpen, tourTarget: "udhari-nav" },
    { href: "/app/cash", label: "Cash Custody", icon: Wallet, tourTarget: "cash-nav" },
    { href: "/app/attendance", label: "Attendance", icon: Clock, tourTarget: "attendance-nav" },
    { href: "/app/employees", label: "Employees", icon: Users, tourTarget: "employees-nav" },
    { href: "/app/settings", label: "Settings", icon: Settings, tourTarget: "settings-nav" },
  ];

  const employeeNav: NavItem[] = [
    { href: "/app", label: "Sales Terminal", icon: ShoppingBag, tourTarget: "sales-terminal-nav" },
    { href: "/app/udhari", label: "Udhari & Repayments", icon: BookOpen, tourTarget: "udhari-nav" },
    { href: "/app/cash", label: "Cash & Closing", icon: Wallet, tourTarget: "cash-nav" },
    { href: "/app/attendance", label: "My Shifts", icon: Clock, tourTarget: "attendance-nav" },
    { href: "/app/sales", label: "My Sales", icon: Receipt, tourTarget: "sales-nav" },
  ];

  return (
    <AppShell
      title={businessName}
      subtitle="CHAI CRM"
      userName={userName}
      roleLabel={membershipRole === "VENDOR_ADMIN" ? "Vendor Admin" : "Employee"}
      navItems={membershipRole === "VENDOR_ADMIN" ? adminNav : employeeNav}
      guidedTour={{
        role: membershipRole,
        permissions: employeePermissions,
        homePath: membershipRole === "VENDOR_ADMIN" ? "/app/dashboard" : "/app",
      }}
    >
      {children}
    </AppShell>
  );
}
