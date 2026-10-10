export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-5xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <div className="flex items-center gap-5">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#fce8e8] text-3xl">
            G
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
              Profile
            </p>
            <h1 className="mt-2 text-3xl font-black text-[#1a1a1a]">Gloria Emeka</h1>
          </div>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <div className="rounded-[20px] bg-[#fce8e8] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#a07070]">Listings</p>
            <p className="mt-3 text-3xl font-black text-[#1a1a1a]">12</p>
          </div>
          <div className="rounded-[20px] bg-[#fce8e8] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#a07070]">Orders</p>
            <p className="mt-3 text-3xl font-black text-[#1a1a1a]">08</p>
          </div>
          <div className="rounded-[20px] bg-[#fce8e8] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#a07070]">Rating</p>
            <p className="mt-3 text-3xl font-black text-[#1a1a1a]">4.8</p>
          </div>
        </div>
      </div>
    </main>
  );
}
