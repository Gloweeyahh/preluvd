"use client";

import { useEffect, useState } from "react";

export default function VerifyCheckoutClient({ reference }: { reference: string | null }) {
  const [message, setMessage] = useState("Confirming your payment with Paystack…");
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!reference) {
      setMessage("No payment reference was provided.");
      setError(true);
      return;
    }

    let active = true;
    setError(false);
    setMessage("Confirming your payment with Paystack…");

    fetch("/api/verify-payment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reference }),
    })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Payment verification failed.");
        return data;
      })
      .then(data => {
        if (!active) return;
        setMessage("Payment confirmed. Your order has been created.");
        if (data.orderId) window.location.assign("/orders/" + data.orderId);
      })
      .catch(reason => {
        if (!active) return;
        setMessage(reason instanceof Error ? reason.message : "Unable to verify payment.");
        setError(true);
      });

    return () => {
      active = false;
    };
  }, [reference, attempt]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff8f8] px-6 py-12">
      <div className="w-full max-w-xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 text-center shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">Preluvd checkout</p>
        <h1 className="mt-3 text-3xl font-black text-[#1a1a1a]">
          {error ? "Payment needs attention" : "One moment"}
        </h1>
        <p role={error ? "alert" : "status"} className="mt-4 text-sm leading-6 text-[#6a5050]">{message}</p>
        {error && (
          <>
            <p className="mt-5 break-all text-xs text-[#a07070]">Reference: {reference || "Not provided"}</p>
            {reference && (
              <button
                type="button"
                onClick={() => setAttempt(value => value + 1)}
                className="mt-6 rounded-full bg-[#c94b6b] px-5 py-3 text-sm font-semibold text-white"
              >
                Retry verification
              </button>
            )}
            <a href="/cart" className="mt-4 inline-flex rounded-full border border-[#f0d8d8] px-5 py-3 text-sm font-semibold text-[#6a5050]">
              Return to cart
            </a>
          </>
        )}
      </div>
    </main>
  );
}
