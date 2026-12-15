"use server";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

export async function addToCart(formData: FormData) {
  const parsed = z.string().uuid().safeParse(String(formData.get("listingId") ?? ""));
  if (!parsed.success) throw new Error("Invalid listing.");
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in to add items to your cart.");
  const { data: listing, error: listingError } = await supabase.from("listings")
    .select("id,status,seller_id").eq("id", parsed.data).maybeSingle();
  if (listingError || !listing || listing.status !== "live") throw new Error("This item is no longer available.");
  if (listing.seller_id === user.id) throw new Error("You cannot add your own listing to your cart.");
  const { error } = await supabase.from("cart_items").upsert(
    { user_id: user.id, listing_id: parsed.data },
    { onConflict: "user_id,listing_id", ignoreDuplicates: true },
  );
  if (error) throw new Error("Unable to add this item to your cart.");
  revalidatePath("/cart");
}

export async function removeFromCart(formData: FormData) {
  const parsed = z.string().uuid().safeParse(String(formData.get("cartItemId") ?? ""));
  if (!parsed.success) throw new Error("Invalid cart item.");
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in.");
  const { error } = await supabase.from("cart_items").delete().eq("id", parsed.data).eq("user_id", user.id);
  if (error) throw new Error("Unable to remove this item.");
  revalidatePath("/cart");
}
