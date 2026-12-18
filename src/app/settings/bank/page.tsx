export default function BankDetailsPage() {
  return (
    <main className="bank-page">
      <div className="bank-shell">
        <div className="bank-card">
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
      </div>
    </main>
  );
}
