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
  userId,
  userName,
  membershipRole,
  employeePermissions,
  children,
}: {
  businessName: string;
  userId: string;
  userName: string;
  membershipRole: "VENDOR_ADMIN" | "EMPLOYEE";
  employeePermissions: GuidedTourPermissions | null;
  children: React.ReactNode;
}) {
  const adminNav: NavItem[] = [
    { href: "/app", label: "Sales Terminal", labelKey: "nav.salesTerminal", icon: ShoppingBag, tourTarget: "sales-terminal-nav" },
    { href: "/app/dashboard", label: "Dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard, tourTarget: "dashboard-nav" },
    { href: "/app/sales", label: "Sales & Reversals", labelKey: "nav.salesReversals", icon: Receipt, tourTarget: "sales-nav" },
    { href: "/app/products", label: "Products & Recipes", labelKey: "nav.productsRecipes", icon: Package, tourTarget: "products-nav" },
    { href: "/app/inward", label: "Inward Receipts", labelKey: "nav.inwardReceipts", icon: Truck, tourTarget: "inward-nav" },
    { href: "/app/inventory", label: "Inventory Ledger", labelKey: "nav.inventoryLedger", icon: Boxes, tourTarget: "inventory-nav" },
    { href: "/app/udhari", label: "Udhari / Khata", labelKey: "nav.udhariKhata", icon: BookOpen, tourTarget: "udhari-nav" },
    { href: "/app/cash", label: "Cash Custody", labelKey: "nav.cashCustody", icon: Wallet, tourTarget: "cash-nav" },
    { href: "/app/attendance", label: "Attendance", labelKey: "nav.attendance", icon: Clock, tourTarget: "attendance-nav" },
    { href: "/app/employees", label: "Employees", labelKey: "nav.employees", icon: Users, tourTarget: "employees-nav" },
    { href: "/app/settings", label: "Settings", labelKey: "nav.settings", icon: Settings, tourTarget: "settings-nav" },
  ];

  const employeeNav: NavItem[] = [
    { href: "/app", label: "Sales Terminal", labelKey: "nav.salesTerminal", icon: ShoppingBag, tourTarget: "sales-terminal-nav" },
    { href: "/app/udhari", label: "Udhari & Repayments", labelKey: "nav.udhariRepayments", icon: BookOpen, tourTarget: "udhari-nav" },
    { href: "/app/cash", label: "Cash & Closing", labelKey: "nav.cashClosing", icon: Wallet, tourTarget: "cash-nav" },
    { href: "/app/attendance", label: "My Shifts", labelKey: "nav.myShifts", icon: Clock, tourTarget: "attendance-nav" },
    { href: "/app/sales", label: "My Sales", labelKey: "nav.mySales", icon: Receipt, tourTarget: "sales-nav" },
  ];

  return (
    <AppShell
      title={businessName}
      languageConfig={{ userId, role: membershipRole }}
      mobileNavMode="HOME_AND_UDHARI"
      subtitle="CHAI CRM"
      userName={userName}
      roleLabel={membershipRole === "VENDOR_ADMIN" ? "Vendor Admin" : "Employee"}
      roleLabelKey={membershipRole === "VENDOR_ADMIN" ? "role.vendorAdmin" : "role.employee"}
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
