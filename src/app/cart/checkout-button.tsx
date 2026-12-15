"use client";
import { useState } from "react";

export default function CheckoutButton({ listingId, deliveryAddress }: { listingId: string; deliveryAddress: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function checkout() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/checkout/initialize", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, deliveryAddress }),
      });
      const data = await response.json();
      if (!response.ok || !data.authorizationUrl) throw new Error(data.error || "Unable to start checkout.");
      window.location.assign(data.authorizationUrl);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to start checkout.");
      setLoading(false);
    }
  }
  return <div>
    <button onClick={checkout} disabled={loading} className="w-full rounded-2xl bg-[#c94b6b] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
      {loading ? "Connecting to Paystack…" : "Continue to secure payment"}
    </button>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
  </div>;
}
