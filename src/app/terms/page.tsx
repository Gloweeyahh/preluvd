export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-4xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">Terms</p>
        <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Terms & Conditions</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-[#6a5050]">
          <p>Preluvd is a marketplace for preloved fashion in Nigeria.</p>
          <p>All listings are subject to review before they go live.</p>
          <p>Buyers may pay through Paystack and funds are held in escrow until order confirmation.</p>
          <p>Platform fees are disclosed at checkout and are applied in accordance with the pricing policy.</p>
        </div>
      </div>
    </main>
  );
}
