import Link from "next/link";
import { Coffee, ShieldCheck } from "lucide-react";

export default function RegisterRedirectPage() {
  return (
    <div className="min-h-screen bg-[#F8F5F5] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl border border-[#E6DFE1] p-6 sm:p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-xl bg-[#4B101D] text-white flex items-center justify-center mx-auto">
          <Coffee className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-[#4B101D]">Vendor Onboarding</h1>
        <p className="text-sm text-[#6B5B5F]">
          New vendor shops are provisioned by the Chai CRM Super Admin. Please sign in with your
          credentials or contact your platform administrator.
        </p>
        <div className="flex flex-col gap-2 pt-2">
          <Link
            href="/login"
            className="w-full py-2.5 rounded-lg bg-[#4B101D] text-white text-sm font-semibold hover:bg-[#3B0C16]"
          >
            Go to Sign In
          </Link>
          <Link
            href="/admin/vendors"
            className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-lg border border-[#E6DFE1] text-sm font-medium text-[#211A1C] hover:bg-[#F8F5F5]"
          >
            <ShieldCheck className="w-4 h-4 text-[#4B101D]" /> Super Admin Vendor Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
