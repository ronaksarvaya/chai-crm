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
import { AppShell, type NavItem } from "./ui/AppShell";

export function VendorAppShellClient({
  businessName,
  userName,
  membershipRole,
  children,
}: {
  businessName: string;
  userName: string;
  membershipRole: "VENDOR_ADMIN" | "EMPLOYEE";
  children: React.ReactNode;
}) {
  const adminNav: NavItem[] = [
    { href: "/app", label: "Sales Terminal", icon: ShoppingBag },
    { href: "/app/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/app/sales", label: "Sales & Reversals", icon: Receipt },
    { href: "/app/products", label: "Products & Recipes", icon: Package },
    { href: "/app/inward", label: "Inward Receipts", icon: Truck },
    { href: "/app/inventory", label: "Inventory Ledger", icon: Boxes },
    { href: "/app/udhari", label: "Udhari / Khata", icon: BookOpen },
    { href: "/app/cash", label: "Cash Custody", icon: Wallet },
    { href: "/app/attendance", label: "Attendance", icon: Clock },
    { href: "/app/employees", label: "Employees", icon: Users },
    { href: "/app/settings", label: "Settings", icon: Settings },
  ];

  const employeeNav: NavItem[] = [
    { href: "/app", label: "Sales Terminal", icon: ShoppingBag },
    { href: "/app/udhari", label: "Udhari & Repayments", icon: BookOpen },
    { href: "/app/cash", label: "Cash & Closing", icon: Wallet },
    { href: "/app/attendance", label: "My Shifts", icon: Clock },
    { href: "/app/sales", label: "My Sales", icon: Receipt },
  ];

  return (
    <AppShell
      title={businessName}
      subtitle="CHAI CRM"
      userName={userName}
      roleLabel={membershipRole === "VENDOR_ADMIN" ? "Vendor Admin" : "Employee"}
      navItems={membershipRole === "VENDOR_ADMIN" ? adminNav : employeeNav}
    >
      {children}
    </AppShell>
  );
}
