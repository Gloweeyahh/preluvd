# Preluvd

Preluvd is a Nigerian preloved fashion marketplace prototype built with Next.js, Supabase, and Paystack. Its pitch demo should use test data and Paystack test mode only; real-money escrow and seller payouts must not be presented as working until they have been completed and verified.

## Pitch-readiness roadmap

See [PITCH_READINESS_TODO.md](./PITCH_READINESS_TODO.md) for the no-new-spend demo checklist, current status, and features deferred until a real-marketplace launch.

## Stack

- Next.js 16
- TypeScript
- Tailwind CSS
- Supabase Auth + Database + Storage
- Paystack
- Resend
- Vercel

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment example:

```bash
cp .env.example .env.local
```

3. Fill in your actual Supabase and Paystack values.

4. Run the app:

```bash
npm run dev
```

## Full production deployment checklist

This is for a future real-marketplace launch; it is not required for the no-spend pitch demo. Do not enable live payments or create billable services as part of the demo checklist.

1. Create Supabase project and run the database SQL schema.
2. In Supabase Auth URL Configuration, set the Site URL to `https://preluvd.vercel.app` and allow `https://preluvd.vercel.app/auth/callback` and `https://preluvd.vercel.app/auth/reset-password` as redirect URLs. Keep localhost URLs only for local development.
3. Create storage bucket for listing photos.
4. Add Paystack production keys.
5. Add Resend sender and API key.
6. Push repo to GitHub.
7. Import project to Vercel.
8. Add all environment variables in Vercel, including `NEXT_PUBLIC_SITE_URL=https://preluvd.vercel.app`.
9. Deploy and test signup, seller upload, admin approval, checkout, and escrow release.

## Core pricing model

- Seller inputs their raw price.
- On admin approval, the listed price becomes price × 1.10.
- Buyers pay the listed price.
- The platform retains the fee automatically.
- Seller payout occurs after buyer confirmation.

## Important files

- `src/lib/pricing.ts` — fee logic
- `src/lib/supabase.ts` — browser client
- `src/lib/supabase-server.ts` — server clients
- `src/app/admin/actions.ts` — listing approval logic
- `src/app/api/verify-payment/route.ts` — Paystack verification
- `src/app/api/release-escrow/route.ts` — payout logic
- `src/app/api/mark-shipped/route.ts` — shipping update

## Notes

This app is designed to be extended into a production marketplace with real Supabase auth, real payment verification, and full admin moderation.
