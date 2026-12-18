import VerifyCheckoutClient from "./verify-checkout-client";

export default async function VerifyCheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ reference?: string }>;
}) {
  const { reference } = await searchParams;
  return <VerifyCheckoutClient reference={reference ?? null} />;
}
