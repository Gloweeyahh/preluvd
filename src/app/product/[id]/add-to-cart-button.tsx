import { addToCart } from "@/app/cart/actions";

export default function AddToCartButton({ listingId }: { listingId: string }) {
  return (
    <form action={addToCart}>
      <input type="hidden" name="listingId" value={listingId} />
      <button
        type="submit"
        className="product-add-button"
      >
        Add to bag
      </button>
    </form>
  );
}
