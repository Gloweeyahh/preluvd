export default function HomePage() {
  const items = [
    { title: "Ivory slip dress", price: "₦12,500", category: "Clothes" },
    { title: "Beige tote bag", price: "₦8,900", category: "Bags" },
    { title: "Black leather heels", price: "₦15,000", category: "Shoes" },
    { title: "Gold statement earrings", price: "₦4,200", category: "Trinkets" },
  ];

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
              Home feed
            </p>
            <h1 className="mt-2 text-4xl font-black text-[#1a1a1a]">Fresh picks</h1>
          </div>
          <button className="rounded-full bg-[#c94b6b] px-5 py-2.5 text-sm font-semibold text-white">
            Sell an item
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {items.map((item) => (
            <article
              key={item.title}
              className="overflow-hidden rounded-[24px] border border-[#f0d8d8] bg-white shadow-sm"
            >
              <div className="flex h-52 items-center justify-center bg-[#fce8e8] text-3xl">
                👗
              </div>
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.1em] text-[#a07070]">
                  <span>{item.category}</span>
                  <span>New</span>
                </div>
                <h2 className="text-xl font-bold text-[#1a1a1a]">{item.title}</h2>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-[#1a1a1a]">{item.price}</span>
                  <button className="rounded-full border border-[#f0d8d8] px-3 py-1.5 text-sm font-semibold text-[#1a1a1a]">
                    View
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
