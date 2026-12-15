"use client";
import { useState } from "react";
export default function CheckoutButton({ listingId, defaultDeliveryAddress }: { listingId: string; defaultDeliveryAddress: string }) {
  const [deliveryAddress, setDeliveryAddress] = useState(defaultDeliveryAddress);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  async function checkout() {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/checkout/initialize", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ listingId, deliveryAddress }) });
      const data = await response.json();
      if (!response.ok || !data.authorizationUrl) throw new Error(data.error || "Unable to start checkout.");
      window.location.assign(data.authorizationUrl);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to start checkout."); setLoading(false); }
  }
  return <div>
    <label className="mb-2 block text-xs font-semibold text-[#6a5050]" htmlFor={"delivery-" + listingId}>Delivery address</label>
    <textarea id={"delivery-" + listingId} value={deliveryAddress} onChange={event => setDeliveryAddress(event.target.value)}
      rows={3} maxLength={500} placeholder="Enter your full delivery address"
      className="mb-3 w-full rounded-xl border border-[#f0d8d8] bg-white p-3 text-sm text-[#1a1a1a]" />
    <button onClick={checkout} disabled={loading || deliveryAddress.trim().length < 10}
      className="w-full rounded-2xl bg-[#c94b6b] px-4 py-3 text-sm font-semibold text-white disabled:opacity-60">
      {loading ? "Connecting to Paystack…" : "Continue to secure payment"}
    </button>
    {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
  </div>;
}
