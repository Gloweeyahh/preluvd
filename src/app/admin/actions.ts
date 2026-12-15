"use server";

import { calcListedPrice } from "@/lib/pricing";
import { requireAdmin } from "@/lib/authz";
import { revalidatePath } from "next/cache";

function getListingId(formData: FormData) {
  const listingId = String(formData.get("listingId") ?? "").trim();
  if (!/^[0-9a-f-]{36}$/i.test(listingId)) {
    throw new Error("A valid listing ID is required.");
  }
  return listingId;
}

export async function approveListing(formData: FormData) {
  const listingId = getListingId(formData);
  const { supabase } = await requireAdmin();

  const { data: listing, error: fetchError } = await supabase
    .from("listings")
    .select("price,status")
    .eq("id", listingId)
    .single();

  if (fetchError || !listing) throw new Error("Unable to load listing.");
  if (listing.status !== "pending") throw new Error("Only pending listings can be approved.");

  const price = Number(listing.price);
  if (!Number.isFinite(price) || price <= 0) throw new Error("Listing price is invalid.");

  const { error } = await supabase
    .from("listings")
    .update({ listed_price: calcListedPrice(price), status: "live" })
    .eq("id", listingId)
    .eq("status", "pending");

  if (error) throw new Error("Unable to approve listing.");
  revalidatePath("/admin");
  revalidatePath("/home");
}

export async function rejectListing(formData: FormData) {
  const listingId = getListingId(formData);
  const { supabase } = await requireAdmin();

  const { error } = await supabase
    .from("listings")
    .update({ status: "rejected" })
    .eq("id", listingId)
    .eq("status", "pending");

  if (error) throw new Error("Unable to reject listing.");
  revalidatePath("/admin");
  revalidatePath("/home");
}
