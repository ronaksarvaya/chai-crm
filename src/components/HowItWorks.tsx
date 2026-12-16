"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  HelpCircle,
  X,
} from "lucide-react";
import { translateInterfaceMessage, useTranslation } from "@/lib/i18n";

export type GuidedTourRole = "VENDOR_ADMIN" | "EMPLOYEE";

export type GuidedTourPermissions = {
  canRecordUdhari: boolean;
  canCreateCustomers: boolean;
  canCollectRepayments: boolean;
  canViewCustomerBalances: boolean;
  canEditCustomerDetails: boolean;
  canRequestCreditReversal: boolean;
};

export type GuidedTourConfig = {
  role: GuidedTourRole;
  permissions: GuidedTourPermissions | null;
  homePath: "/app" | "/app/dashboard";
};

type TourStep = {
  id: string;
  path: string;
  target: string;
  fallbackTarget: string;
  eyebrow: string;
  title: string;
  body: string;
};

function vendorSteps(): TourStep[] {
  return [
    {
      id: "dashboard",
      path: "/app/dashboard",
      target: "dashboard-overview",
      fallbackTarget: "dashboard-nav",
      eyebrow: "01 / Shop overview",
      title: "Start with your shop dashboard",
      body: "This is your daily control room. Review sales totals, active shifts, cash exceptions, Udhari approvals, disputes, and low-stock alerts before you decide what needs attention.",
    },
    {
      id: "sales",
      path: "/app/sales",
      target: "sales-history",
      fallbackTarget: "sales-nav",
      eyebrow: "02 / Sales",
      title: "Review sales and reversals",
      body: "Sales & Reversals shows every transaction, its payment methods, employee, customer, and status. Completed sales are corrected through an audited reversal with a reason.",
    },
    {
      id: "products",
      path: "/app/products",
      target: "products-catalog",
      fallbackTarget: "products-nav",
      eyebrow: "03 / Catalog",
      title: "Manage products and recipes",
      body: "Create sellable products and raw materials here. Configure recipes on sellable products so each sale consumes the right ingredients from stock. Recipe saves create new versions for future sales.",
    },
    {
      id: "inward",
      path: "/app/inward",
      target: "inward-receipts",
      fallbackTarget: "inward-nav",
      eyebrow: "04 / Purchasing",
      title: "Record inward stock",
      body: "Save supplier deliveries with products, quantities, units, purchase prices, and invoice references. Only confirmed receipts increase available inventory.",
    },
    {
      id: "inventory",
      path: "/app/inventory",
      target: "inventory-ledger",
      fallbackTarget: "inventory-nav",
      eyebrow: "05 / Inventory",
      title: "Keep the stock ledger accurate",
      body: "Compare expected stock with a physical count, then record the actual quantity and a reason. Low-stock warnings and append-only movements make discrepancies easier to trace.",
    },
    {
      id: "udhari",
      path: "/app/udhari",
      target: "udhari-ledger",
      fallbackTarget: "udhari-nav",
      eyebrow: "06 / Customer credit",
      title: "Manage Udhari and Khata",
      body: "Create customers, review balances, approve credit when required, collect repayments with customer verification, and resolve disputes from one workspace.",
    },
    {
      id: "cash",
      path: "/app/cash",
      target: "cash-custody",
      fallbackTarget: "cash-nav",
      eyebrow: "07 / Cash control",
      title: "Track cash custody",
      body: "Cash held by employees is tracked separately from revenue. Compare custody balances, record shift closings, and keep handovers pending until the receiver confirms them.",
    },
    {
      id: "attendance",
      path: "/app/attendance",
      target: "attendance-shifts",
      fallbackTarget: "attendance-nav",
      eyebrow: "08 / Attendance",
      title: "See who is working",
      body: "Attendance is based on explicit Start Shift and End Shift events. Review open shifts and manually close a forgotten shift with an audited reason when needed.",
    },
    {
      id: "employees",
      path: "/app/employees",
      target: "employee-management",
      fallbackTarget: "employees-nav",
      eyebrow: "09 / People and access",
      title: "Manage employees and permissions",
      body: "Create employee accounts and decide who can record Udhari, create customers, view balances, collect repayments, edit customer details, or request credit reversals.",
    },
    {
      id: "settings",
      path: "/app/settings",
      target: "settings-page",
      fallbackTarget: "settings-nav",
      eyebrow: "10 / Policies",
      title: "Keep shop settings current",
      body: "Settings controls vendor policies such as active-shift requirements, Udhari approval behavior, and offline options. Your dashboard remains the place to review business performance.",
    },
  ];
}

function employeeSteps(permissions: GuidedTourPermissions | null): TourStep[] {
  const steps: TourStep[] = [
    {
      id: "shift",
      path: "/app",
      target: "shift-control",
      fallbackTarget: "sales-terminal-nav",
      eyebrow: "01 / Before serving",
      title: "Start your shift",
      body: "Tap Start Shift on the Sales Terminal before counter work. Chai CRM records an explicit attendance event and shows when your shift is active.",
    },
    {
      id: "products",
      path: "/app",
      target: "sales-products",
      fallbackTarget: "sales-terminal-nav",
      eyebrow: "02 / At the counter",
      title: "Choose products quickly",
      body: "Tap +1 Cash for a one-item sale, or tap + to build a multi-item order. Adjust quantities in the cart before checkout.",
    },
    {
      id: "payments",
      path: "/app",
      target: "payment-cart",
      fallbackTarget: "sales-terminal-nav",
      eyebrow: "03 / Payment",
      title: "Complete the sale",
      body: "Use CASH or UPI for the order. For a split order, enter each portion so the payment total matches the cart. Cash and UPI sales can queue offline and sync later.",
    },
  ];

  const credit = permissions;
  if (
    credit &&
    (credit.canRecordUdhari ||
      credit.canCreateCustomers ||
      credit.canCollectRepayments ||
      credit.canViewCustomerBalances ||
      credit.canEditCustomerDetails)
  ) {
    const permittedActions = [
      credit.canRecordUdhari ? "record Udhari sales" : "",
      credit.canCreateCustomers ? "create customers" : "",
      credit.canViewCustomerBalances ? "view balances" : "",
      credit.canEditCustomerDetails ? "edit customer details" : "",
      credit.canCollectRepayments ? "collect repayments" : "",
    ].filter(Boolean);
    steps.push({
      id: "udhari",
      path: "/app/udhari",
      target: "udhari-ledger",
      fallbackTarget: "udhari-nav",
      eyebrow: "04 / Enabled for you",
      title: "Use Udhari and customer tools",
      body: `Your vendor has enabled you to ${permittedActions.join(", ")}. Use the Udhari & Repayments screen; credit limits and vendor approval rules still apply.`,
    });
  }

  steps.push(
    {
      id: "closing",
      path: "/app/cash",
      target: "cash-closing",
      fallbackTarget: "cash-nav",
      eyebrow: `${String(steps.length + 1).padStart(2, "0")} / End of shift`,
      title: "Declare your shift cash",
      body: "In Cash & Closing, enter the physical cash you hold and explain any difference from the expected amount. This creates your shift cash closing record.",
    },
    {
      id: "handover",
      path: "/app/cash",
      target: "cash-handover",
      fallbackTarget: "cash-nav",
      eyebrow: `${String(steps.length + 2).padStart(2, "0")} / Handover`,
      title: "Hand over cash safely",
      body: "Enter the amount and an optional reference to initiate a handover. The transfer is complete only after the vendor admin or designated receiver confirms it.",
    },
    {
      id: "attendance",
      path: "/app/attendance",
      target: "attendance-shifts",
      fallbackTarget: "attendance-nav",
      eyebrow: `${String(steps.length + 3).padStart(2, "0")} / Your record`,
      title: "Review your attendance",
      body: "My Shifts lists your start and end events. If you forgot to close a shift, tell the vendor admin so they can review it through the audited correction flow.",
    },
    {
      id: "sales-history",
      path: "/app/sales",
      target: "sales-history",
      fallbackTarget: "sales-nav",
      eyebrow: `${String(steps.length + 4).padStart(2, "0")} / Your activity`,
      title: "Check your recorded sales",
      body: "My Sales shows your transactions, payment methods, customers when applicable, and current status. Historical sales cannot be deleted from the terminal.",
    }
  );

  return steps;
}

function visibleTarget(id: string): HTMLElement | null {
  const elements = Array.from(document.querySelectorAll<HTMLElement>(`[data-tour-target="${id}"]`));
  return elements.find((element) => {
    const rect = element.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }) ?? null;
}

function rectFor(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  return { left: rect.left, top: rect.top, width: rect.width, height: rect.height, right: rect.right, bottom: rect.bottom };
}

export function GuidedTour({
  open,
  config,
  onClose,
}: {
  open: boolean;
  config: GuidedTourConfig;
  onClose: () => void;
}) {
  const { t, locale } = useTranslation();
  const pathname = usePathname();
  const router = useRouter();
  const steps = useMemo(
    () => (config.role === "VENDOR_ADMIN" ? vendorSteps() : employeeSteps(config.permissions)),
    [config.permissions, config.role]
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<ReturnType<typeof rectFor> | null>(null);
  const [targetMissing, setTargetMissing] = useState(false);
  const [cardPosition, setCardPosition] = useState({ left: 16, top: 80, width: 360 });
  const cardRef = useRef<HTMLDivElement>(null);
  const targetRectRef = useRef<ReturnType<typeof rectFor> | null>(null);
  const activeStep = steps[stepIndex] ?? steps[0];
  const localizedStep = {
    ...activeStep,
    eyebrow: translateInterfaceMessage(activeStep.eyebrow, locale),
    title: translateInterfaceMessage(activeStep.title, locale),
    body: translateInterfaceMessage(activeStep.body, locale),
  };
  const hasTargetRect = targetRect !== null;

  const updateTargetRect = useCallback((nextRect: ReturnType<typeof rectFor> | null) => {
    targetRectRef.current = nextRect;
    setTargetRect(nextRect);
  }, []);

  const navigateForStep = useCallback(
    (step: TourStep) => {
      if (pathname !== step.path) router.push(step.path);
    },
    [pathname, router]
  );

  const goToStep = useCallback(
    (index: number) => {
      const nextIndex = Math.max(0, Math.min(index, steps.length - 1));
      const nextStep = steps[nextIndex];
      setStepIndex(nextIndex);
      navigateForStep(nextStep);
    },
    [navigateForStep, steps]
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => cardRef.current?.focus(), 0);
    return () => window.clearTimeout(timer);
  }, [activeStep.id, open]);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let attempts = 0;
    let retryTimer: number | undefined;
    const targetIds = [activeStep.target, activeStep.fallbackTarget];

    const findAndMeasure = () => {
      if (cancelled) return;
      const element = targetIds.map(visibleTarget).find(Boolean) ?? null;
      if (!element && attempts < 12) {
        attempts += 1;
        retryTimer = window.setTimeout(findAndMeasure, 180);
        return;
      }
      if (!element) {
        window.setTimeout(() => {
          if (!cancelled) {
            updateTargetRect(null);
            setTargetMissing(true);
          }
        }, 0);
        return;
      }
      element.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
      window.setTimeout(() => {
        if (!cancelled) {
          updateTargetRect(rectFor(element));
          setTargetMissing(false);
        }
      }, 220);
    };

    window.setTimeout(findAndMeasure, 100);
    return () => {
      cancelled = true;
      if (retryTimer) window.clearTimeout(retryTimer);
    };
  }, [activeStep, open, pathname, updateTargetRect]);

  useEffect(() => {
    if (!open || !targetRectRef.current) return;
    const reposition = () => {
      const element = visibleTarget(activeStep.target) ?? visibleTarget(activeStep.fallbackTarget);
      if (element) updateTargetRect(rectFor(element));
      const currentRect = targetRectRef.current;
      if (!currentRect) return;
      const cardHeight = cardRef.current?.offsetHeight ?? 280;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      if (viewportWidth < 640) {
        setCardPosition({ left: 16, top: Math.max(16, viewportHeight - cardHeight - 16), width: viewportWidth - 32 });
        return;
      }
      const cardWidth = Math.min(380, viewportWidth - 32);
      let left = currentRect.right + 18;
      let top = currentRect.top;
      if (left + cardWidth > viewportWidth - 16) left = Math.max(16, currentRect.left - cardWidth - 18);
      if (top + cardHeight > viewportHeight - 16) top = currentRect.top - cardHeight - 18;
      if (top < 16) top = Math.min(viewportHeight - cardHeight - 16, currentRect.bottom + 18);
      setCardPosition({ left, top: Math.max(16, top), width: cardWidth });
    };
    const timer = window.setTimeout(reposition, 0);
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", reposition, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", reposition);
      window.removeEventListener("scroll", reposition, true);
    };
  }, [activeStep, hasTargetRect, open, updateTargetRect]);

  if (!open) return null;

  const finish = () => onClose();
  const isLast = stepIndex === steps.length - 1;

  return (
    <div className="fixed inset-0 z-[80]" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {targetRect ? (
        <div
          className="pointer-events-none fixed rounded-2xl border-2 border-[#F3C969] transition-all duration-300"
          style={{
            left: targetRect.left - 8,
            top: targetRect.top - 8,
            width: targetRect.width + 16,
            height: targetRect.height + 16,
            boxShadow: "0 0 0 9999px rgba(23, 8, 13, 0.72), 0 0 30px rgba(243, 201, 105, 0.45)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-[#17080D]/72" />
      )}

      <div
        ref={cardRef}
        tabIndex={-1}
        className="fixed z-[90] rounded-2xl border border-white/20 bg-[#4B101D] p-5 text-white shadow-2xl outline-none transition-[left,top,width] duration-300 sm:p-6"
        style={{ left: cardPosition.left, top: cardPosition.top, width: cardPosition.width }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#F3C969]">
            <HelpCircle className="h-4 w-4" />
            {localizedStep.eyebrow}
          </div>
          <button type="button" onClick={finish} className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white" aria-label={t("Skip tour")}>
            <X className="h-4 w-4" />
          </button>
        </div>
        <h2 id="tour-title" className="mt-4 text-xl font-bold tracking-tight">{localizedStep.title}</h2>
        <p className="mt-2 text-sm leading-6 text-[#F8F5F5]/85">{localizedStep.body}</p>
        {targetMissing && (
          <p className="mt-3 rounded-lg border border-[#F3C969]/30 bg-[#F3C969]/10 px-3 py-2 text-xs text-[#F9E5A5]">
            {t("This screen is not available right now. You can continue safely.")}
          </p>
        )}
        <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/15 pt-4">
          <button type="button" onClick={finish} className="text-xs font-semibold text-white/70 hover:text-white">{t("Skip Tour")}</button>
          <div className="flex items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-white/65" aria-live="polite">{t("Step {{current}} of {{total}}", { current: stepIndex + 1, total: steps.length })}</span>
            <button
              type="button"
              onClick={() => goToStep(stepIndex - 1)}
              disabled={stepIndex === 0}
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-white/20 px-2.5 text-xs font-semibold hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
              <span className="hidden sm:inline">{t("Previous")}</span>
            </button>
            <button
              type="button"
              onClick={() => (isLast ? finish() : goToStep(stepIndex + 1))}
              className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#F3C969] px-3 text-xs font-bold text-[#4B101D] hover:bg-[#F9E5A5]"
            >
              {isLast ? <CheckCircle2 className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
              {isLast ? t("Finish") : t("Next")}
            </button>
          </div>
        </div>
      </div>

      <div className="pointer-events-none fixed bottom-5 left-5 z-[85] hidden items-center gap-1.5 text-xs font-medium text-white/70 sm:flex">
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("Follow the highlighted feature")}
      </div>
    </div>
  );
}
