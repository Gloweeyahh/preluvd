export default function NotificationsPage() {
  const items = [
    { id: "1", title: "Your item sold", body: "A buyer has placed an order for your ivory slip dress." },
    { id: "2", title: "Payment released", body: "₦12,500 has been transferred to your bank account." },
    { id: "3", title: "Item approved", body: "Your listing is now live on the marketplace." },
  ];

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
            Notifications
          </p>
          <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Updates</h1>
        </div>

        <div className="space-y-4">
          {items.map((item) => (
            <div key={item.id} className="rounded-[24px] border border-[#f0d8d8] bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-[#1a1a1a]">{item.title}</h2>
              <p className="mt-2 text-sm text-[#6a5050]">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
