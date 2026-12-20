# Preluvd Pitch-Readiness Checklist

## Goal and guardrails

The goal is to make Preluvd as convincing and reliable as possible for a product pitch without spending money for now. This is a demo-readiness plan, not a promise that the marketplace is ready to handle real customers or real money.

- Use the services and free-tier allowances already available. Check quotas before enabling anything; do not upgrade plans or create billable resources.
- Keep Paystack in test mode. Do not make real charges, enable transfers, or collect real bank details.
- Use clearly identified test accounts and sample listings in a safe environment. Do not add fabricated inventory to the live marketplace.
- Be honest in the pitch about what is working, simulated, or still planned.
- Treat live Supabase findings in the audit as unverified until we inspect the correct project.

## Current baseline

- [x] Email sign-in no longer redirects to localhost (confirmed by the user).
- [x] Public homepage image assets are no longer blocked by authentication.
- [x] Confirmed PR #1 and PR #2 are merged to `main`. The local `hardening/preluvd-api-security` branch is older; the previous fix branch's commit is included in `main`.
- [x] Started this checklist from `main` at `a04cff3`.
- [x] Re-check the active Vercel deployment, its source branch, and the production homepage before presenting.
- [x] Re-check the live Supabase project findings below. Do not change database permissions or migrations based only on the pasted audit.

## Phase 1 — Make the core demo trustworthy

- [x] Verify the actual app behavior for `/` and `/home`. `/` is the live-listings marketplace, while `/home` was an older hard-coded demo. `/home` now redirects to `/`, and auth, listing-submit, and admin revalidation use the canonical route.
- [x] Fix Supabase session refresh during Server Component rendering. The Proxy now forwards refreshed cookies to downstream rendering and the browser; the server client safely ignores cookie writes that Next.js disallows during Server Component rendering.
- [x] Allow signed-out visitors to browse public listings, but require authentication for listing submissions, cart changes, and checkout; add a sign-out action to the profile page.
- [x] Verify new email and Google accounts get a corresponding `profiles` row. If not, add reliable, idempotent profile provisioning and test it.
- [ ] Re-check `preluvd_is_admin()` privileges and its `SECURITY DEFINER` configuration. The live definitions only check the caller's own `auth.uid()` profile; the private helper uses an empty search path, and neither ACL grants to `PUBLIC`. `anon` and `authenticated` have explicit EXECUTE grants. Direct anonymous calls to the private helper are blocked by private-schema permissions, while an authenticated call without a user claim returned false. Still verify anonymous listing RLS behavior because its live policy references the private helper before changing grants or policies.
- [ ] Check whether leaked-password protection is available in the existing Supabase plan. Enable it if available without upgrading.
- [ ] Reconcile the `listing_photos` delete privilege with the intended owner/admin policy.
- [ ] Compare live migration history, checked-in migrations, and `schema.sql`. Make a safe, repeatable setup for a fresh test database; never reset production to make the files match.
- [ ] Confirm `payment_intents` remains server-only. Do not add browser policies just to remove an informational audit finding.
- [ ] Add a listing-photo bucket only after checking existing free-tier storage limits and verifying its access rules.

## Phase 2 — Demonstrate the marketplace journeys

- [ ] Apply listing/storage permissions in Supabase, then test a seller submission with 2–3 photos, pending review in `/admin`, and approval on the public marketplace.
- [ ] Let an admin approve or reject a listing; show the seller the updated status.
- [ ] Confirm approved listings appear on the public marketplace and product photos load.
- [ ] Make product favourites/wishlist actions work, or clearly hide them until they do.
- [ ] Make visible search, category, price, sorting, and promotional links behave as expected.
- [ ] Make the product gallery usable on mobile and desktop, including missing-image states.
- [ ] Make cart and checkout behavior clear. Use Paystack test mode only, and clearly label test transactions.
- [ ] Demonstrate the order journey with test data: order status, seller shipping/tracking update, buyer delivery confirmation, and buyer/seller order history.
- [ ] Make seller and admin screens support the actions shown in the demo; hide or label unfinished controls.
- [ ] Do not claim real escrow release or seller payouts. Keep transfers and bank-detail collection disabled for the pitch demo.

## Phase 3 — Catch problems before the pitch

- [ ] Add or confirm automated pull-request checks for lint, TypeScript, and a production build using existing tooling.
- [ ] Add focused tests for pricing, profile provisioning, payment verification/idempotency, and order status transitions.
- [ ] Run the complete demo flow in a safe test environment: browse, sign in, list with photos, approve, search, add to cart, test payment, and inspect both order histories.
- [ ] Check desktop and mobile layouts, browser console/network errors, loading/empty/error states, and keyboard/accessibility basics.
- [ ] Verify the current deployment and important public routes. Do not treat a successful build alone as proof that the demo works.
- [ ] Prepare a short, repeatable demo script and use only test accounts/data.

## Phase 4 — Pitch presentation

- [ ] Make the README distinguish working demo features from planned or test-only features.
- [ ] Prepare clear desktop and mobile screenshots.
- [ ] Prepare a simple architecture/database overview and a short buyer-to-seller walkthrough.
- [ ] Include a concise known-limitations section, especially around test payments, escrow, and payouts.

## Later — Real-marketplace launch, not required for this no-spend pitch

- [ ] Revisit production payment processing, bank verification, seller payouts, refunds, and reconciliation only after their security and operational flows are designed and tested.
- [ ] Review provider plans, free-tier limits, legal/compliance obligations, monitoring, support, and incident recovery before accepting real customers or money.
- [ ] Do not add a keepalive job by default. First confirm that it is needed and allowed by the provider's current plan and policies.

## Working agreement

We will take one unchecked item at a time. Before each change, confirm its current behavior; after the change, run the smallest useful verification and update this checklist. Keep secrets out of chat and out of this document.
