export default function CartPage() {
  const items = [
    { name: "Ivory slip dress", price: 12500, qty: 1 },
    { name: "Gold earrings", price: 4200, qty: 1 },
  ];

  const subtotal = items.reduce((total, item) => total + item.price * item.qty, 0);
  const fee = Math.ceil(subtotal * 0.1);
  const total = subtotal + fee;

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
            Cart
          </p>
          <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Your bag</h1>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.3fr_0.7fr]">
          <div className="space-y-4">
            {items.map((item) => (
              <div key={item.name} className="rounded-[24px] border border-[#f0d8d8] bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fce8e8] text-2xl">
                      👗
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-[#1a1a1a]">{item.name}</h2>
                      <p className="text-sm text-[#6a5050]">Qty: {item.qty}</p>
                    </div>
                  </div>
                  <p className="text-lg font-black text-[#1a1a1a]">₦{item.price.toLocaleString("en-NG")}</p>
                </div>
              </div>
            ))}
          </div>

          <aside className="rounded-[28px] border border-[#f0d8d8] bg-white p-6 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
            <h2 className="text-2xl font-black text-[#1a1a1a]">Summary</h2>

            <div className="mt-6 space-y-3 text-sm text-[#6a5050]">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-semibold text-[#1a1a1a]">₦{subtotal.toLocaleString("en-NG")}</span>
              </div>
              <div className="flex justify-between">
                <span>Buyer protection fee</span>
                <span className="font-semibold text-[#1a1a1a]">₦{fee.toLocaleString("en-NG")}</span>
              </div>
              <div className="flex justify-between border-t border-[#f0d8d8] pt-3 text-base font-bold text-[#1a1a1a]">
                <span>Total</span>
                <span>₦{total.toLocaleString("en-NG")}</span>
              </div>
            </div>

            <button className="mt-8 w-full rounded-2xl bg-[#c94b6b] px-4 py-3 text-sm font-semibold text-white">
              Pay with Paystack
            </button>
          </aside>
        </div>
      </div>
    </main>
  );
}
