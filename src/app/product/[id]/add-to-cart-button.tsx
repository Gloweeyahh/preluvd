import Link from "next/link";
import { addToCart } from "@/app/cart/actions";

export default function AddToCartButton({
  listingId,
  isAuthenticated,
}: {
  listingId: string;
  isAuthenticated: boolean;
}) {
  if (!isAuthenticated) {
    return (
      <Link href="/auth" className="product-add-button">
        Sign in to add to bag
      </Link>
    );
  }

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
