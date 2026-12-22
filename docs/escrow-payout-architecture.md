# Preluvd escrow and seller payout architecture

## Objective

Implement a secure, auditable seller payout workflow for the Preluvd portfolio demonstration. Paystack test mode will be configured separately. No live transfers are enabled by this work.

This design distinguishes an internal escrow ledger from actual custody of funds. A database row with status `held` is an application record only. It does not establish that Paystack or another regulated provider is holding funds in escrow.

## Current implementation findings

- Checkout initialization creates a server-side payment intent and redirects to Paystack.
- Payment verification checks the Paystack reference, amount, currency, buyer, listing, and metadata before calling `finalize_preluvd_payment`.
- Payment finalisation creates an order and an `escrow` row with status `held`.
- Sellers can mark an order as shipped.
- `/api/release-escrow`, `/api/save-bank-details`, and `/api/verify-bank-account` are disabled.
- No buyer delivery-confirmation workflow or completed dispute workflow was found.
- The current `profiles` schema contains bank name, bank code, account number, account name, and Paystack recipient code. These fields should not remain broadly readable profile data.
- The live Supabase migration history does not match the migration filenames currently present in GitHub. Reconcile this before preparing or applying schema changes.

## Provider capabilities and boundaries

Paystack's Nigerian transfer flow supports:
1. Listing supported banks.
2. Resolving an account number against a bank code.
3. Creating a NUBAN transfer recipient.
4. Initiating a transfer from the Paystack balance using a unique reference.
5. Receiving `transfer.success`, `transfer.failed`, and `transfer.reversed` webhook events, with transfer verification as a reconciliation fallback.

Transfers require an eligible registered business and available Paystack balance. A transfer API is a disbursement mechanism, not an escrow custody service.

Paystack split payments settle the vendor's share to their subaccount when the transaction settles. That is not compatible with a delayed release after delivery confirmation unless a separate supported holding arrangement is agreed with the provider.

## Target lifecycle

`payment_verified` -> `funds_pending_custody` -> `held` -> `seller_shipped` -> `buyer_confirmed` -> `release_approved` -> `transfer_pending` -> `paid`

Exception paths:
- A dispute moves the order and ledger to a frozen state and blocks release.
- A failed transfer remains retryable only after provider status is reconciled and the same idempotency reference is safely reused.
- A reversed transfer returns the ledger to an unpaid/reconciliation state and requires review.
- A refund is a separate provider operation with its own reference, status, and audit trail. Never represent a refund as a payout reversal unless the provider confirms it.

The exact `held` state must not be enabled as a claim of actual escrow custody until a regulated provider arrangement supports it.

## Proposed data model

### Seller payout accounts

Store in a dedicated table, not the public profile:
- seller user ID
- country and currency
- bank code and display bank name
- encrypted account number (or provider token if available)
- resolved account name
- Paystack recipient code
- verification timestamp and status
- created/updated timestamps

Do not expose raw account numbers through normal profile reads or browser APIs. Use least-privilege access, strict RLS, and server-only operations. Confirm whether provider recipient records can be used to avoid retaining raw account numbers.

### Escrow ledger

One record per order, with:
- order ID (unique)
- currency
- gross amount, seller amount, platform fee in integer minor units
- provider payment reference and transaction ID
- custody provider and custody reference, when a genuine custody arrangement exists
- state, release eligibility timestamp, released timestamp
- dispute/refund flags and timestamps

Do not store floating-point money. Preserve the original checkout amount split as immutable values.

### Payout ledger

One payout attempt per transfer reference:
- order and escrow IDs
- seller ID and verified payout-account ID
- amount in kobo and currency
- unique provider transfer reference (16-50 permitted characters; use UUID-derived lowercase reference)
- provider transfer code/ID
- status: queued, pending, success, failed, reversed, unknown
- provider response metadata with sensitive fields removed
- initiated, reconciled, and updated timestamps

Enforce a unique constraint on the provider reference and prevent more than one successful payout per escrow.

### Audit events

Append-only events for account verification, delivery confirmation, dispute opening/resolution, release approval, transfer initiation, webhook receipt, status reconciliation, refunds, and administrative overrides. Record actor, action, target, timestamp, and redacted metadata.

## Security and processing rules

- Authenticate every seller and buyer action from the server-side session.
- Verify ownership and current order state on the server.
- Never accept seller ID, recipient code, amount, or payout status from the browser as authoritative.
- Resolve the bank account and show the returned account name for explicit seller confirmation before creating a recipient.
- Keep Paystack secret keys server-side only.
- Verify Paystack webhook signatures against the raw request body before processing.
- Make webhook handling idempotent; persist provider event/reference identifiers.
- Initiate a transfer only after server-side release eligibility checks and explicit admin approval for the portfolio demo.
- Use a unique transfer reference per payout intent. Do not generate a new reference merely because a request timed out.
- Treat pending and unknown provider states as unresolved, not successful.
- Mark a payout paid only after a verified provider success event or a successful transfer verification response.
- Never allow the seller to trigger their own payout.
- Do not enable live transfer mode as part of this implementation.

## Implementation sequence

1. Reconcile live Supabase migration history with GitHub and inspect existing constraints, grants, policies, and function permissions.
2. Create a dedicated, least-privilege payout-account data model and protect existing profile bank columns.
3. Add escrow and payout ledgers, audit events, indexes, constraints, and server-only database operations.
4. Implement bank list, account resolution, seller confirmation, and recipient creation.
5. Implement buyer delivery confirmation and dispute freeze.
6. Implement admin-authorised payout initiation with idempotency and a strict test-mode guard.
7. Implement signed Paystack transfer webhooks and status reconciliation.
8. Add an admin payout/reconciliation screen and seller payout history.
9. Test success, duplicate request, timeout, pending, failed, reversed, disputed, and refund scenarios in test mode.
10. Only after provider and legal review, decide whether a real custody/escrow partner is required and suitable.

## Non-goals for this phase

- No live transfers or real buyer charges.
- No changes to the production Supabase database.
- No claim that Preluvd currently provides regulated escrow custody.
- No merging to `main` without review and explicit approval.
