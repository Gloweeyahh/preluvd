export default function BankDetailsPage() {
  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-3xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
          Bank details
        </p>
        <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Set up payouts</h1>

        <form className="mt-8 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Bank name</label>
            <input className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]" placeholder="Access Bank" />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Account number</label>
              <input className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]" placeholder="0123456789" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Account name</label>
              <input className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]" placeholder="Gloria Emeka" />
            </div>
          </div>

          <button className="w-full rounded-2xl bg-[#c94b6b] px-4 py-3 text-sm font-semibold text-white hover:bg-[#b63d5f]">
            Verify and save bank details
          </button>
        </form>
      </div>
    </main>
  );
}
