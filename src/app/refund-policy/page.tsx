export default function RefundPolicyPage() {
  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-4xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">Refunds</p>
        <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Refund & Dispute Policy</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-[#6a5050]">
          <p>Buyers may open a dispute if an item is materially different from its listing description.</p>
          <p>Escrow remains protected until the buyer confirms delivery and satisfaction.</p>
          <p>Refunds may be issued after review by the platform team.</p>
        </div>
      </div>
    </main>
  );
}
