export const LISTING_PHOTO_BUCKET = "listing-photos";
export const LISTING_PHOTO_MIN_COUNT = 2;
export const LISTING_PHOTO_MAX_COUNT = 3;
export const LISTING_PHOTO_MAX_BYTES = 5 * 1024 * 1024;

export const LISTING_PHOTO_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export function isAllowedListingPhotoType(type: string): type is (typeof LISTING_PHOTO_MIME_TYPES)[number] {
  return LISTING_PHOTO_MIME_TYPES.some((allowedType) => allowedType === type);
}

export function getListingPhotoExtension(type: string) {
  switch (type) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return null;
  }
}
