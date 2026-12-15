export default function BankDetailsPage() {
  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-3xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">Bank details</p>
        <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Set up payouts</h1>
        <div className="mt-8 rounded-2xl border border-[#f0d8d8] bg-[#fff8f8] p-5 text-sm leading-6 text-[#6a5050]">
          <p className="font-semibold text-[#1a1a1a]">Payout setup is not available yet.</p>
          <p className="mt-2">
            We are implementing secure bank verification and Paystack recipient registration.
            Your bank details will not be collected until that flow is ready.
          </p>
        </div>
      </div>
    </main>
  );
}
