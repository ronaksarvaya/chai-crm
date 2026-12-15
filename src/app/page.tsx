import Link from "next/link";
import { Coffee, ShieldCheck, Store, Smartphone, ArrowRight } from "lucide-react";
import { PwaInstallButton } from "@/components/PwaInstallButton";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#211A1C] flex flex-col">
      <header className="border-b border-[#E6DFE1] bg-white">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-[#4B101D] text-white flex items-center justify-center">
              <Coffee className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-[#4B101D]">CHAI CRM</span>
          </div>
          <div className="flex items-center gap-2.5">
            <PwaInstallButton variant="light" />
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-medium bg-[#4B101D] text-white hover:bg-[#3B0C16] rounded-lg"
            >
              Sign In
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 py-12 sm:py-16 w-full">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8F5F5] border border-[#E6DFE1] text-xs font-semibold text-[#4B101D] mb-4">
            <Smartphone className="w-3.5 h-3.5" />
            Mobile-First Installable PWA
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#211A1C] mb-4">
            Every cup sold, every rupee collected, every gram of stock —{" "}
            <span className="text-[#4B101D]">traceable.</span>
          </h1>
          <p className="text-base text-[#6B5B5F] mb-8">
            Built for chai vendors and small retail shops. One-tap employee sales terminal,
            configurable recipes, Udhari Khata with customer verification, and shift cash custody.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/app"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#4B101D] text-white font-semibold text-sm hover:bg-[#3B0C16]"
            >
              Open Vendor App <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-[#E6DFE1] bg-[#F8F5F5] text-[#211A1C] font-semibold text-sm hover:border-[#7B1E32]"
            >
              <ShieldCheck className="w-4 h-4 text-[#4B101D]" />
              Super Admin Portal
            </Link>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mt-12">
          <div className="p-5 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
            <Store className="w-6 h-6 text-[#4B101D] mb-3" />
            <h2 className="font-semibold text-base mb-1">1-Tap Sales & Recipes</h2>
            <p className="text-sm text-[#6B5B5F]">
              Tap +1 to record a chai sale, deduct milk/tea/sugar automatically, and log cash or UPI.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
            <ShieldCheck className="w-6 h-6 text-[#4B101D] mb-3" />
            <h2 className="font-semibold text-base mb-1">Verified Udhari Khata</h2>
            <p className="text-sm text-[#6B5B5F]">
              Per-employee credit limits, customer acknowledgements (OTP/QR), and self-service disputes.
            </p>
          </div>
          <div className="p-5 rounded-xl border border-[#E6DFE1] bg-[#F8F5F5]">
            <Coffee className="w-6 h-6 text-[#4B101D] mb-3" />
            <h2 className="font-semibold text-base mb-1">Cash Custody & Shifts</h2>
            <p className="text-sm text-[#6B5B5F]">
              Track cash held by each employee separately from revenue, with confirmed handovers.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
