export default function OrdersPage() {
  const orders = [
    { id: "ORD-1024", item: "Ivory slip dress", status: "Shipped" },
    { id: "ORD-1023", item: "Beige tote bag", status: "In transit" },
    { id: "ORD-1021", item: "Gold earrings", status: "Delivered" },
  ];

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
            Orders
          </p>
          <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Your orders</h1>
        </div>

        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-[24px] border border-[#f0d8d8] bg-white p-5 shadow-sm">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-[#a07070]">{order.id}</p>
                  <h2 className="mt-2 text-xl font-bold text-[#1a1a1a]">{order.item}</h2>
                </div>
                <span className="rounded-full bg-[#fce8e8] px-3 py-1.5 text-sm font-semibold text-[#1a1a1a]">
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
