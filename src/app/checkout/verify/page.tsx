"use client";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

export default function VerifyCheckoutPage() {
  const params = useSearchParams();
  const reference = params.get("reference");
  const [message, setMessage] = useState("Confirming your payment with Paystack…");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!reference) { setMessage("No payment reference was provided."); setError(true); return; }
    let active = true;
    fetch("/api/verify-payment", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Payment verification failed.");
      return data;
    }).then(data => {
      if (!active) return;
      setMessage("Payment confirmed. Your order has been created.");
      if (data.orderId) window.location.assign("/orders/" + data.orderId);
    }).catch(reason => {
      if (!active) return;
      setMessage(reason instanceof Error ? reason.message : "Unable to verify payment.");
      setError(true);
    });
    return () => { active = false; };
  }, [reference]);

  return <main className="flex min-h-screen items-center justify-center bg-[#fff8f8] px-6 py-12">
    <div className="w-full max-w-xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 text-center shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">Preluvd checkout</p>
      <h1 className="mt-3 text-3xl font-black text-[#1a1a1a]">{error ? "Payment needs attention" : "One moment"}</h1>
      <p className="mt-4 text-sm leading-6 text-[#6a5050]">{message}</p>
      {error && <p className="mt-5 break-all text-xs text-[#a07070]">Reference: {reference || "Not provided"}</p>}
      {error && <a href="/cart" className="mt-6 inline-flex rounded-full bg-[#c94b6b] px-5 py-3 text-sm font-semibold text-white">Return to cart</a>}
    </div>
  </main>;
}
