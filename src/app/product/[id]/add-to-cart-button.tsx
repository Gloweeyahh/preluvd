import { addToCart } from "@/app/cart/actions";

export default function AddToCartButton({ listingId }: { listingId: string }) {
  return (
    <form action={addToCart}>
      <input type="hidden" name="listingId" value={listingId} />
      <button
        type="submit"
        className="w-full rounded-2xl bg-[#c94b6b] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#b83f5e]"
      >
        Add to bag
      </button>
    </form>
  );
}
