export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-4xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">Privacy</p>
        <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Privacy Policy</h1>
        <div className="mt-6 space-y-4 text-sm leading-7 text-[#6a5050]">
          <p>We collect only the information needed to run the marketplace securely.</p>
          <p>This includes user profile data, order information, and payment processing data.</p>
          <p>We do not sell personal information to third parties.</p>
        </div>
      </div>
    </main>
  );
}
