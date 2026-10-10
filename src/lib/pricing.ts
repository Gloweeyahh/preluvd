export const PLATFORM_FEE_RATE = 0.1;

export function calcListedPrice(sellerPrice: number): number {
  return Math.ceil(sellerPrice * (1 + PLATFORM_FEE_RATE));
}

export function calcPriceSplit(listedPrice: number) {
  const platformFee = Math.ceil(
    listedPrice - listedPrice / (1 + PLATFORM_FEE_RATE),
  );
  const sellerPayout = listedPrice - platformFee;

  return { sellerPayout, platformFee };
}

export function formatNGN(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}
