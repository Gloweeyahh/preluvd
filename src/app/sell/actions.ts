"use server";

import { calcListedPrice } from "@/lib/pricing";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { LISTING_PHOTO_BUCKET, LISTING_PHOTO_MAX_COUNT, LISTING_PHOTO_MIN_COUNT } from "@/lib/listing-photo-config";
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

  const rawPhotoPaths = formData.getAll("photoPaths");
  const photoPathPattern = new RegExp(`^${user.id}/[\\da-f-]{36}\\.(jpg|png|webp)$`, "i");
  const photoPaths = rawPhotoPaths.filter(
    (path): path is string => typeof path === "string" && photoPathPattern.test(path),
  );

  if (
    photoPaths.length !== rawPhotoPaths.length ||
    photoPaths.length < LISTING_PHOTO_MIN_COUNT ||
    photoPaths.length > LISTING_PHOTO_MAX_COUNT ||
    new Set(photoPaths).size !== photoPaths.length
  ) {
    return { error: "Upload 2 or 3 valid item photos before submitting." };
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

  let listingId: string | null = null;
  try {
    const { data: listing, error } = await supabase
      .from("listings")
      .insert({
      seller_id: user.id,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      condition: parsed.data.condition,
      size: parsed.data.size,
      price: parsed.data.price,
      listed_price: listedPrice,
      status: "pending",
      })
      .select("id")
      .single();

    if (error) {
      console.error("[createListing] Listing insert was rejected.", {
        code: error.code,
        message: error.message,
      });
      return { error: "We couldn't submit your listing. Please try again in a moment." };
    }

    listingId = listing.id;
  } catch (error) {
    console.error("[createListing] Listing insert request failed.", error);
    return { error: "We couldn't reach the listing service. Please try again." };
  }

  if (!listingId) {
    return { error: "We couldn't confirm your listing was created. Please try again." };
  }

  const photoRows = photoPaths.map((path, index) => ({
    listing_id: listingId,
    url: supabase.storage.from(LISTING_PHOTO_BUCKET).getPublicUrl(path).data.publicUrl,
    storage_path: path,
    is_cover: index === 0,
  }));

  let photoInsertFailed = false;
  try {
    const { error } = await supabase.from("listing_photos").insert(photoRows);
    if (error) {
      console.error("[createListing] Listing photos insert was rejected.", {
        code: error.code,
        message: error.message,
      });
      photoInsertFailed = true;
    }
  } catch (error) {
    console.error("[createListing] Listing photos insert request failed.", error);
    photoInsertFailed = true;
  }

  if (photoInsertFailed) {
    let listingRolledBack = false;
    try {
      const { data: deletedListing, error } = await supabase
        .from("listings")
        .delete()
        .eq("id", listingId)
        .eq("seller_id", user.id)
        .eq("status", "pending")
        .select("id")
        .maybeSingle();

      if (error) {
        console.error("[createListing] Failed to roll back listing after photo failure.", {
          code: error.code,
          message: error.message,
        });
      } else {
        listingRolledBack = Boolean(deletedListing);
      }
    } catch (error) {
      console.error("[createListing] Listing rollback request failed.", error);
    }

    if (!listingRolledBack) {
      return {
        error: "Your listing may have been saved without its photos. Please contact support before submitting again.",
      };
    }

    return { error: "We couldn't save the photos, so your listing wasn't submitted. Please try again." };
  }

  revalidatePath("/seller");
  revalidatePath("/admin");
  redirect("/seller?submitted=1");
}
