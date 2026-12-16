"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, AlertTriangle } from "lucide-react";

function VerifyContent() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "ok" | "err">("loading");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!token) {
        setStatus("err");
        setMsg("Missing verification token.");
        return;
      }
      fetch("/api/verifications/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmToken: token }),
      })
        .then(async (res) => {
          const json = await res.json();
          if (!res.ok) {
            setStatus("err");
            setMsg(json.error || "Verification failed");
          } else {
            setStatus("ok");
            setMsg("Thank you! Your payment acknowledgement has been verified and recorded.");
          }
        })
        .catch(() => {
          setStatus("err");
          setMsg("Network error.");
        });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [token]);

  return (
    <div className="min-h-screen bg-[#F8F5F5] flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded-xl border border-[#E6DFE1] max-w-md w-full text-center space-y-3">
        {status === "loading" && <p className="text-sm text-[#6B5B5F]">Verifying payment...</p>}
        {status === "ok" && (
          <>
            <CheckCircle2 className="w-10 h-10 text-green-700 mx-auto" />
            <h1 className="font-bold text-lg text-[#4B101D]">Payment Acknowledged</h1>
            <p className="text-sm text-[#6B5B5F]">{msg}</p>
          </>
        )}
        {status === "err" && (
          <>
            <AlertTriangle className="w-10 h-10 text-red-700 mx-auto" />
            <h1 className="font-bold text-lg">Verification Failed</h1>
            <p className="text-sm text-[#6B5B5F]">{msg}</p>
          </>
        )}
      </div>
    </div>
  );
}

export default function CustomerVerifyQrPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <VerifyContent />
    </Suspense>
  );
}
