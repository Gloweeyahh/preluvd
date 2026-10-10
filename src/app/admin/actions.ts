"use server";

import { calcListedPrice } from "@/lib/pricing";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";

export async function approveListing(formData: FormData) {
  const listingId = String(formData.get("listingId") ?? "");

  if (!listingId) {
    throw new Error("Listing not found.");
  }

  const supabase = await createServerSupabaseClient();
  const { data: listing, error: fetchError } = await supabase
    .from("listings")
    .select("price")
    .eq("id", listingId)
    .single();

  if (fetchError || !listing) {
    throw new Error(fetchError?.message ?? "Unable to load listing.");
  }

  const { error } = await supabase
    .from("listings")
    .update({
      listed_price: calcListedPrice(Number(listing.price)),
      status: "live",
    })
    .eq("id", listingId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin");
}

export async function rejectListing(formData: FormData) {
  const listingId = String(formData.get("listingId") ?? "");

  if (!listingId) {
    throw new Error("Listing not found.");
  }

  const supabase = await createServerSupabaseClient();

  const { error } = await supabase
    .from("listings")
    .update({ status: "rejected" })
    .eq("id", listingId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/admin");
}
