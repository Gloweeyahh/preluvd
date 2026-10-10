"use server";

import { calcListedPrice } from "@/lib/pricing";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createListing(formData: FormData) {
  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  const category = String(formData.get("category") ?? "");
  const condition = String(formData.get("condition") ?? "");
  const size = String(formData.get("size") ?? "");
  const price = Number(formData.get("price") ?? 0);

  if (!title || !category || !condition || !size || !price) {
    throw new Error("Please fill in all listing details.");
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const { error } = await supabase.from("listings").insert({
    seller_id: user.id,
    title,
    description,
    category,
    condition,
    size,
    price,
    listed_price: calcListedPrice(price),
    status: "pending",
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/sell");
  redirect("/home");
}
