import { createServerSupabaseClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import { createListing } from "./actions";

export default async function SellPage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  return (
    <main className="sell-page">
      <div className="sell-shell">
        <div className="sell-heading">
          <p className="section-kicker">SELL WITH PRELUVD</p>
          <h1>Give your good finds<br />a new home.</h1>
          <p>
          Your item will be reviewed before it goes live. The platform fee is added on approval.
          </p>
        </div>

        <form action={createListing} className="sell-form">
          <h2>Tell us about your item</h2>
          <div>
            <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Title</label>
            <input
              name="title"
              required
              className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
              placeholder="Ivory satin dress"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Description</label>
            <textarea
              name="description"
              rows={4}
              className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
              placeholder="Describe condition, fit, and any notable details..."
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Category</label>
              <select
                name="category"
                required
                className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
                defaultValue=""
              >
                <option value="" disabled>
                  Select category
                </option>
                <option value="Clothes">Clothes</option>
                <option value="Bags">Bags</option>
                <option value="Shoes">Shoes</option>
                <option value="Trinkets">Trinkets</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Condition</label>
              <select
                name="condition"
                required
                className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
                defaultValue=""
              >
                <option value="" disabled>
                  Select condition
                </option>
                <option value="New">New</option>
                <option value="Excellent">Excellent</option>
                <option value="Very good">Very good</option>
                <option value="Good">Good</option>
              </select>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Size</label>
              <input
                name="size"
                required
                className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
                placeholder="M / 8 / 38"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#1a1a1a]">Seller price (₦)</label>
              <input
                name="price"
                type="number"
                min="100"
                step="100"
                required
                className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
                placeholder="5000"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#fce8e8] p-4 text-sm text-[#6a5050]">
            Pricing reminder: the buyer protection fee is added automatically after approval. The
            seller still receives their full asking price.
          </div>

          <button
            type="submit"
            className="sell-submit-button"
          >
            Submit for approval
          </button>
        </form>
      </div>
    </main>
  );
}
