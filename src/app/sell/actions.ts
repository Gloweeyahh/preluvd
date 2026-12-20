"use server";

import { calcListedPrice } from "@/lib/pricing";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

type ListingActionState = {
  error: string | null;
};

const listingSchema = z.object({
  title: z.string().trim().min(1, "Enter a title.").max(120, "Keep the title under 120 characters."),
  description: z.string().trim().max(2000, "Keep the description under 2,000 characters."),
  category: z.enum(["Clothes", "Bags", "Shoes", "Trinkets"], {
    error: "Choose a category.",
  }),
  condition: z.enum(["New", "Excellent", "Very good", "Good"], {
    error: "Choose the item's condition.",
  }),
  size: z.string().trim().min(1, "Enter a size.").max(40, "Keep the size under 40 characters."),
  price: z.coerce
    .number()
    .int("Enter a whole-number price.")
    .min(100, "The seller price must be at least ₦100.")
    .refine((value) => value % 100 === 0, "Enter a price in increments of ₦100.")
    .refine(Number.isSafeInteger, "Enter a valid seller price."),
});

export async function createListing(
  _previousState: ListingActionState,
  formData: FormData,
): Promise<ListingActionState> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  const parsed = listingSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description") ?? "",
    category: formData.get("category"),
    condition: formData.get("condition"),
    size: formData.get("size"),
    price: formData.get("price"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Check the listing details and try again." };
  }

  try {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      console.error("[createListing] Could not verify seller profile.", {
        code: profileError.code,
        message: profileError.message,
      });
      return { error: "We couldn't verify your seller profile. Please refresh and try again." };
    }

    if (!profile) {
      return {
        error: "Your account profile isn't ready to list items yet. Sign out and back in, then try again.",
      };
    }
  } catch (error) {
    console.error("[createListing] Seller profile request failed.", error);
    return { error: "We couldn't verify your seller profile. Please refresh and try again." };
  }

  const listedPrice = calcListedPrice(parsed.data.price);
  if (!Number.isSafeInteger(listedPrice)) {
    return { error: "Enter a lower seller price and try again." };
  }

  try {
    const { error } = await supabase.from("listings").insert({
      seller_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      condition: parsed.data.condition,
      size: parsed.data.size,
      price: parsed.data.price,
      listed_price: listedPrice,
      status: "pending",
    });

    if (error) {
      console.error("[createListing] Listing insert was rejected.", {
        code: error.code,
        message: error.message,
      });
      return { error: "We couldn't submit your listing. Please try again in a moment." };
    }
  } catch (error) {
    console.error("[createListing] Listing insert request failed.", error);
    return { error: "We couldn't reach the listing service. Please try again." };
  }

  revalidatePath("/seller");
  revalidatePath("/admin");
  redirect("/seller?submitted=1");
}
