export default function SellerDashboardPage() {
  const listings = [
    { title: "Ivory slip dress", status: "Pending" },
    { title: "Beige tote bag", status: "Live" },
    { title: "Gold earrings", status: "Sold" },
  ];

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
              Seller dashboard
            </p>
            <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Your listings</h1>
          </div>
          <a href="/sell" className="rounded-full bg-[#c94b6b] px-5 py-2.5 text-sm font-semibold text-white">
            Add new item
          </a>
        </div>

        <div className="space-y-4">
          {listings.map((listing) => (
            <div key={listing.title} className="rounded-[24px] border border-[#f0d8d8] bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#1a1a1a]">{listing.title}</h2>
                  <p className="mt-1 text-sm text-[#6a5050]">Status: {listing.status}</p>
                </div>
                <span className="rounded-full bg-[#fce8e8] px-3 py-1.5 text-sm font-semibold text-[#1a1a1a]">
                  {listing.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
