"use client";

import { useActionState, useEffect, useRef, useState, startTransition, type ChangeEvent, type FormEvent } from "react";
import { createClient } from "@/lib/supabase";
import {
  getListingPhotoExtension,
  isAllowedListingPhotoType,
  LISTING_PHOTO_BUCKET,
  LISTING_PHOTO_MAX_BYTES,
  LISTING_PHOTO_MAX_COUNT,
  LISTING_PHOTO_MIN_COUNT,
} from "@/lib/listing-photo-config";
import { createListing } from "./actions";

const initialState = { error: null };

async function removeUploadedPhotos(paths: string[]) {
  if (!paths.length) return;

  try {
    const { error } = await createClient().storage.from(LISTING_PHOTO_BUCKET).remove(paths);
    if (error) {
      console.error("[ListingForm] Failed to clean up uploaded photos.", {
        code: error.name,
        message: error.message,
      });
    }
  } catch (error) {
    console.error("[ListingForm] Photo cleanup request failed.", error);
  }
}

export default function ListingForm() {
  const [state, formAction, pending] = useActionState(createListing, initialState);
  const [photos, setPhotos] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const uploadedPaths = useRef<string[]>([]);
  const [values, setValues] = useState({
    title: "",
    description: "",
    category: "",
    condition: "",
    size: "",
    price: "",
  });

  useEffect(() => {
    return () => photoPreviews.forEach((preview) => URL.revokeObjectURL(preview));
  }, [photoPreviews]);

  useEffect(() => {
    if (!state.error || !uploadedPaths.current.length) return;

    const paths = uploadedPaths.current;
    uploadedPaths.current = [];
    void removeUploadedPhotos(paths);
  }, [state]);

  function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const selectedPhotos = Array.from(event.currentTarget.files ?? []);
    let error: string | null = null;

    if (selectedPhotos.length < LISTING_PHOTO_MIN_COUNT || selectedPhotos.length > LISTING_PHOTO_MAX_COUNT) {
      error = "Choose 2 or 3 photos.";
    } else if (selectedPhotos.some((photo) => !isAllowedListingPhotoType(photo.type))) {
      error = "Photos must be JPG, PNG, or WebP images.";
    } else if (selectedPhotos.some((photo) => photo.size > LISTING_PHOTO_MAX_BYTES)) {
      error = "Each photo must be 5 MB or smaller.";
    }

    if (error) {
      setPhotos([]);
      setPhotoPreviews([]);
      setPhotoError(error);
      event.currentTarget.value = "";
      return;
    }

    setPhotos(selectedPhotos);
    setPhotoPreviews(selectedPhotos.map((photo) => URL.createObjectURL(photo)));
    setPhotoError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPhotoError(null);

    if (photos.length < LISTING_PHOTO_MIN_COUNT || photos.length > LISTING_PHOTO_MAX_COUNT) {
      setPhotoError("Choose 2 or 3 photos before submitting.");
      return;
    }

    const client = createClient();
    const formData = new FormData(event.currentTarget);
    formData.delete("photos");
    const uploadedPhotoPaths: string[] = [];
    setUploading(true);

    try {
      const {
        data: { user },
        error: authError,
      } = await client.auth.getUser();

      if (authError || !user) {
        if (authError) {
          console.error("[ListingForm] Could not verify upload session.", {
            message: authError.message,
          });
        }
        setPhotoError("Your session expired. Sign in again before uploading photos.");
        return;
      }

      for (const photo of photos) {
        const extension = getListingPhotoExtension(photo.type);
        if (!extension) {
          setPhotoError("Photos must be JPG, PNG, or WebP images.");
          return;
        }

        const path = `${user.id}/${crypto.randomUUID()}.${extension}`;
        const { error } = await client.storage.from(LISTING_PHOTO_BUCKET).upload(path, photo, {
          cacheControl: "3600",
          contentType: photo.type,
          upsert: false,
        });

        if (error) {
          console.error("[ListingForm] Photo upload was rejected.", {
            message: error.message,
          });
          throw new Error("Photo upload failed.");
        }

        uploadedPhotoPaths.push(path);
      }

      uploadedPaths.current = uploadedPhotoPaths;
      uploadedPhotoPaths.forEach((path) => formData.append("photoPaths", path));
      startTransition(() => formAction(formData));
    } catch (error) {
      console.error("[ListingForm] Photo upload request failed.", error);
      await removeUploadedPhotos(uploadedPhotoPaths);
      setPhotoError("We couldn't upload all your photos. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  const isBusy = uploading || pending;

  return (
    <form onSubmit={handleSubmit} className="sell-form" aria-busy={isBusy}>
      <h2>Tell us about your item</h2>
      <div>
        <label htmlFor="listing-title">Title</label>
        <input
          id="listing-title"
          name="title"
          required
          maxLength={120}
          value={values.title}
          onChange={(event) => setValues({ ...values, title: event.target.value })}
          className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
          placeholder="Ivory satin dress"
        />
      </div>

      <div>
        <label htmlFor="listing-description">Description</label>
        <textarea
          id="listing-description"
          name="description"
          rows={4}
          maxLength={2000}
          value={values.description}
          onChange={(event) => setValues({ ...values, description: event.target.value })}
          className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
          placeholder="Describe condition, fit, and any notable details..."
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="listing-category">Category</label>
          <select
            id="listing-category"
            name="category"
            required
            value={values.category}
            onChange={(event) => setValues({ ...values, category: event.target.value })}
            className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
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
          <label htmlFor="listing-condition">Condition</label>
          <select
            id="listing-condition"
            name="condition"
            required
            value={values.condition}
            onChange={(event) => setValues({ ...values, condition: event.target.value })}
            className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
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
          <label htmlFor="listing-size">Size</label>
          <input
            id="listing-size"
            name="size"
            required
            maxLength={40}
            value={values.size}
            onChange={(event) => setValues({ ...values, size: event.target.value })}
            className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
            placeholder="M / 8 / 38"
          />
        </div>

        <div>
          <label htmlFor="listing-price">Seller price (₦)</label>
          <input
            id="listing-price"
            name="price"
            type="number"
            min="100"
            step="100"
            required
            value={values.price}
            onChange={(event) => setValues({ ...values, price: event.target.value })}
            className="w-full rounded-2xl border border-[#f0d8d8] bg-[#fffaf9] px-4 py-3 text-sm outline-none focus:border-[#c94b6b]"
            placeholder="5000"
          />
        </div>
      </div>

      <div className="sell-photo-upload">
        <label htmlFor="listing-photos">Item photos (2–3 required)</label>
        <p>Upload clear JPG, PNG, or WebP photos. Each photo can be up to 5 MB.</p>
        <input
          id="listing-photos"
          name="photos"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          required
          onChange={handlePhotoChange}
          className="sell-photo-input"
        />
        {photos.length > 0 && (
          <div className="sell-photo-previews">
            {photoPreviews.map((preview, index) => (
              <figure key={preview}>
                <img src={preview} alt={`Selected item photo ${index + 1}`} />
                <figcaption>{index === 0 ? "Cover photo" : `Photo ${index + 1}`}</figcaption>
              </figure>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-[#fce8e8] p-4 text-sm text-[#6a5050]">
        Pricing reminder: the buyer protection fee is added automatically after approval. The
        seller still receives their full asking price.
      </div>

      {state.error && (
        <p className="sell-form-error" role="alert">
          {state.error}
        </p>
      )}
      {photoError && (
        <p className="sell-form-error" role="alert">
          {photoError}
        </p>
      )}

      <button type="submit" className="sell-submit-button" disabled={isBusy}>
        {uploading ? "Uploading photos..." : pending ? "Submitting..." : "Submit for approval"}
      </button>
    </form>
  );
}
