# Preluvd seller payout, ledger, and returns architecture

## Objective and scope

Design a secure, auditable seller-payable workflow for Preluvd's managed decluttering/resale platform. Paystack is used to collect buyer payments; Paystack is not the seller payout rail in this design. Preluvd account managers initiate seller bank transfers outside the application and record/reconcile them in Preluvd.

This document describes application accounting and workflow. A database ledger is not a bank account, safeguarded client-money arrangement, or proof that funds are segregated. No live transfers, live refunds, hosted schema changes, or production payment settings are part of this design work.

## Agreed business rules

1. A successful buyer payment creates an order and a provisional seller payable using the existing checkout price split.
2. The buyer must confirm delivery. That confirmation timestamp starts a three-working-day return window.
3. Working days are Monday through Saturday. Sundays and Nigerian public holidays are excluded.
4. The delivery-confirmation date is the starting point, not a counted working day. Count the next qualifying working days. Payout becomes eligible only after the third qualifying working day has fully elapsed.
5. A return or dispute opened before payout eligibility freezes the affected order's seller payable until the case is resolved.
6. Managers can pay one order at a time or combine multiple eligible orders for the same seller into one manual bank transfer.
7. Seller payouts are external bank transfers initiated by authorised Preluvd account managers. The app records approval, transfer evidence/reference, and reconciliation; it does not call Paystack Transfers.
8. For an approved return, the buyer refund is:
   `total amount actually paid - original delivery fee paid - 5% of total amount actually paid`.
9. The 5% deduction is Preluvd's operational-cost contribution intended to cover return delivery. The actual return-delivery cost is not deducted a second time.
10. The refund calculation is based on immutable amounts captured at checkout. It must not use current delivery pricing or current commission settings.
11. A refund is a separate financial event. It must not be represented as a seller payout reversal unless the actual accounting entries support that treatment.

## Working-day calculation

The three-working-day period is a calendar-policy rule, not a fixed 72-hour duration.

- Use the delivery-confirmation timestamp as the starting event.
- Do not count the delivery-confirmation date itself as day one.
- Count Monday through Saturday as working days.
- Exclude Sundays.
- Exclude Nigerian public holidays using a maintained holiday calendar.
- Eligibility begins only after the third counted working day has fully elapsed, using the configured Preluvd business timezone (Africa/Lagos).
- Example: delivery confirmed on Friday, with no public holiday: Saturday is day 1, Sunday is excluded, Monday is day 2, Tuesday is day 3, and payout becomes eligible after Tuesday has ended (Wednesday at 00:00 Africa/Lagos).
- If a holiday falls on a counted weekday or Saturday, skip it and continue counting.
- If a holiday is announced or corrected after the original calculation, recompute eligibility against the authoritative holiday calendar and preserve an audit event if the eligibility timestamp changes.
- The holiday calendar must record date, public name/reason, source, and last verification date. Do not rely on a hardcoded list that silently becomes stale.

**Implementation decision:** store the raw delivery-confirmation timestamp and calculate eligibility from a versioned/maintained holiday calendar. The calculated `payout_eligible_at` may be stored as a cache/snapshot, but server-side payout approval must revalidate it against the current calendar and order holds.

## Current code findings (feature branch)

- Checkout initialization creates a server-side `payment_intents` row and redirects the buyer to Paystack.
- Payment verification checks reference, amount, currency, buyer, listing, and metadata before calling `finalize_preluvd_payment`.
- The finalizer creates an `orders` row and an `escrow` row with status `held`.
- The `escrow` row is only an internal application record; it does not prove external custody or segregation of money.
- The current price split is calculated from the listing's listed price. Existing `orders.amount`, `orders.seller_payout`, and `orders.platform_fee` are numeric naira fields; payment intents also store `amount_kobo`.
- Checkout currently sends the listing's `listed_price` (or `price`) as the Paystack amount. The inspected checkout and order creation code do not preserve a separate original delivery-fee amount.
- Sellers can mark orders as shipped. No buyer delivery-confirmation endpoint or completed return workflow was found in the inspected branch.
- `/api/release-escrow` returns 503 and must remain disabled until the new workflow is implemented and tested.
- Seller bank list and account-resolution endpoints exist. Bank-detail persistence and the old provider-backed payout endpoints are disabled.
- `requireAdmin()` checks the signed-in user's server-side profile `is_admin` flag. The existing admin page currently handles listing approvals, not finance operations.
- The live Supabase migration ledger and repository migration files are not one-to-one. Do not apply a new hosted migration until the schema/migration reconciliation is complete.

## Financial data model

Use a ledger plus explicit reservations. Do not maintain a mutable “seller balance” field as the source of truth.

### 1. `seller_ledger_entries`

Append-only, signed financial entries for seller obligations.

Suggested fields:
- `id` UUID primary key
- `seller_id` UUID
- `order_id` UUID
- `entry_type`: `sale_credit`, `refund_adjustment`, `payout_debit`, `recovery_debit`, `manual_adjustment`
- `amount_kobo` BIGINT (positive credits, negative debits)
- `currency` constrained to `NGN`
- `source_type` and `source_id` for the originating payment, refund, payout, or approved adjustment
- `idempotency_key` unique
- `description`, redacted metadata, `created_at`, and optional `created_by`

A successful payment finalisation creates exactly one `sale_credit` for the seller's payable amount. Refunds or corrections create new adjustment entries; never edit or delete old financial entries. A unique source/idempotency constraint prevents duplicate credits.

### 2. `seller_payouts`

One manual transfer batch for one seller. Supports a single order or several orders.

Suggested fields:
- `id`, `seller_id`, `amount_kobo`, `currency`
- `status`: `pending_approval`, `approved`, `transfer_recorded`, `reconciled`, `rejected`, `failed`, `cancelled`
- destination bank display name and masked account number; do not expose full account details in ordinary profile reads
- `requested_by`, `approved_by`, `recorded_by`, `reconciled_by`
- external bank transfer reference and evidence metadata
- `approved_at`, `transfer_recorded_at`, `reconciled_at`, `created_at`, `updated_at`

A manager approval reserves funds but does not mark the seller as paid. Recording a transfer is also not final reconciliation. Only a verified/reconciled external transfer posts the seller's `payout_debit` ledger entry and completes the payout.

### 3. `seller_payout_items`

Join table connecting a payout batch to the exact orders/ledger credits being settled.

Suggested fields:
- `id`, `payout_id`, `order_id`, `seller_id`
- `ledger_entry_id` (the sale credit being settled)
- `amount_kobo`
- unique constraint preventing an order's payable credit from being reserved or settled twice

All items in one payout must belong to the same seller. A payout may contain one item (individual) or multiple items (batch).

### 4. `order_return_cases`

Tracks the return lifecycle and payout freeze.

Suggested fields:
- `id`, `order_id`, `buyer_id`, `seller_id`
- `reason`, `description`
- `status`: `requested`, `under_review`, `approved`, `return_in_transit`, `item_received`, `validated`, `rejected`, `closed`
- `requested_at`, `reviewed_by`, `reviewed_at`, `resolution`, timestamps

A return request must be checked against the order's delivery confirmation and policy window. An open return case blocks payout even if the three-working-day timer has expired.

### 5. `order_refunds`

One record per approved refund operation (support partial refunds if the business policy later requires them).

Suggested fields:
- `id`, `order_id`, `return_case_id`, `buyer_id`
- `original_total_paid_kobo`
- `original_delivery_fee_kobo`
- `operational_deduction_kobo` (5% of total amount actually paid)
- `refund_amount_kobo`
- `currency`, `status`: `pending_approval`, `approved`, `processing`, `refunded`, `failed`, `rejected`
- external refund reference, `approved_by`, `processed_by`, timestamps

Calculate using integer kobo and a single documented rounding rule:
`refund = total_paid - original_delivery_fee - round(total_paid * 0.05)`.
Reject negative results for manual review; never create a negative refund. Do not deduct actual return-delivery cost again.

### 6. `payout_audit_logs`

Append-only records for payout and refund actions:
- actor ID and role
- action and target record
- previous/new status
- timestamp
- reason/notes and redacted metadata

Record approval, rejection, transfer details entered, reconciliation, return decisions, refund processing, and privileged overrides.

## Order financial snapshot

The checkout/order records must preserve immutable amounts:
- item/listing amount
- original delivery fee charged to the buyer
- total amount actually paid
- seller payable
- Preluvd platform fee
- currency and payment reference

Store all new financial amounts as integer kobo. Existing naira numeric fields may remain for backwards compatibility during migration, but new accounting logic must use the integer-kobo snapshot and must not recompute old orders from current listing prices.

**Agreed delivery-pricing direction:** delivery is priced from an estimated package weight assigned using a maintained item-category baseline. The starting rate is **₦1,000 per kg**. For example, ordinary clothing may use a 1 kg baseline, while cameras and similar equipment may use a category-specific estimate in the 5–8 kg range. These are illustrative starting estimates, not verified weights for every product.

- Maintain a server-controlled category-to-estimated-package-weight table. Sellers and buyers must not be able to submit an arbitrary weight or delivery fee as authoritative.
- Base category estimates on reasonable, documented reference data and review/update them when better carrier or product data becomes available. Store the source and last-reviewed date for each baseline.
- Calculate the delivery fee from the selected category baseline and the ₦1,000/kg rate. The exact policy for fractional kilograms and rounding must be defined before implementation; do not silently choose a rounding rule.
- Show the estimated package weight and delivery fee before payment.
- Include the calculated delivery fee in the Paystack checkout amount and preserve the exact fee, baseline/version, item amount, and total paid in the immutable order financial snapshot.
- Refunds must use the original delivery fee actually charged, not a newly calculated fee or a later baseline.
- The checkout and payment finaliser must use the same server-calculated snapshot so the amount verified with Paystack, the order total, and refund records reconcile exactly.

**Implementation status:** the pricing direction and starting rate are agreed, but the category catalogue, authoritative reference sources, fractional-kilogram rounding, and integration into checkout/order accounting still need to be specified and implemented.

## Balance and reservation rules

- Ledger balance = sum of posted seller ledger entries.
- Available payable = ledger balance minus amounts reserved by payouts in `approved` or `transfer_recorded` states, and minus any other explicitly frozen amounts.
- Pending approval does not reserve money until the approval transaction succeeds.
- Approval must atomically re-check eligibility and available balance, lock the relevant payable records, and create payout items.
- Rejected/cancelled payouts release reservations.
- Failed or unreconciled transfers do not post a payout debit. A failed transfer releases its reservation only after the external bank outcome is known.
- Reconciliation posts exactly one payout debit per settled item, using unique idempotency keys.
- A return approved before payout settlement posts the appropriate seller payable adjustment and creates a separate buyer refund record.
- If an exceptional refund is approved after seller payout, record a seller recovery/receivable obligation for manual follow-up; do not rewrite the completed payout.

## Eligibility rules

An order becomes payout-eligible only when all conditions hold:
1. Payment is verified and the seller payable credit exists.
2. Buyer delivery confirmation is recorded server-side.
3. The three-working-day period has fully elapsed under the Monday-Saturday, excluding-Sunday-and-Nigerian-public-holidays calendar described above.
4. No open return case exists.
5. No unresolved dispute, fraud review, or other payout hold exists.
6. The payable has not already been reserved or settled.

The seller cannot self-confirm delivery for payout eligibility. Delivery confirmation must be a buyer action or an independently verified delivery event. An administrator override, if ever supported, must require a reason and create an audit event.

## Manual payout workflow

1. Manager views eligible seller payables.
2. Manager selects one order or multiple eligible orders for the same seller.
3. Server-side transaction revalidates eligibility against the holiday calendar and current holds, calculates the total from ledger entries, and reserves the selected items.
4. A separately authorised manager approves the payout (recommended separation of requester and approver for larger batches; demo policy can enforce this consistently).
5. Account manager performs the bank transfer outside Preluvd.
6. Manager records the transfer reference, amount, date, destination account suffix, and evidence.
7. A reconciliation step checks that recorded transfer amount equals the reserved payout amount and marks it reconciled.
8. Reconciliation posts the corresponding ledger debits exactly once.

No Paystack Transfer API, recipient creation, or automatic disbursement is required for this manual-bank-transfer design. The old disabled `release-escrow` route must not be repurposed to accept browser-supplied amounts or recipient details.

## Refund workflow

1. Buyer requests a return during the permitted window.
2. The system freezes the order's seller payable.
3. A manager reviews the request and records approval/rejection.
4. For an approved return, the return is received and validated under Preluvd's policy.
5. The system snapshots the original transaction amounts and calculates:
   - operational deduction = 5% of total amount actually paid
   - delivery deduction = original delivery fee paid by buyer
   - buyer refund = total amount actually paid minus both deductions
6. An authorised manager processes the refund through the supported payment/refund channel outside this seller payout workflow and records the provider/bank reference.
7. Refund completion and seller ledger adjustment are recorded atomically in Preluvd after the external outcome is confirmed.

## Security requirements

- Keep financial tables in a non-exposed schema where practical, or otherwise enable RLS and revoke all browser-role privileges by default.
- Use server-only database access for financial writes. Never expose service-role credentials in the browser.
- Authenticate the actor and check admin permissions on every manager operation; do not trust client-supplied role flags.
- Sellers can read only their own permitted payout summaries/history, not internal ledger metadata, other sellers' records, or full bank details.
- Buyers can read only their own return/refund status.
- Never accept seller ID, order amount, seller payable, payout amount, bank account, or status as authoritative from the browser.
- Use database transactions/row locks for payout approval, reservation, refund finalisation, and ledger posting.
- Use unique idempotency keys and constraints to prevent duplicate credits, refunds, reservations, and payout debits.
- Audit logs are append-only and contain no raw bank credentials or unnecessary personal data.
- Full bank account numbers require a separate protected storage/access design. Existing profile bank columns must not be newly exposed or copied into general-purpose API responses.

## Implementation sequence

1. Complete read-only schema reconciliation and inspect the live order, payment-intent, escrow, delivery, and profile columns, grants, and RLS.
2. Define and document the category weight baselines, reference sources, fractional-kilogram rounding, and normal-order delivery-fee accounting; confirm the three-working-day calendar and authoritative Nigerian public-holiday source.
3. Design a forward-only migration on the feature branch. Do not apply it to the hosted database until reviewed and explicitly approved.
4. Add immutable order financial snapshots and seller ledger credit creation inside the existing atomic payment finaliser.
5. Add buyer delivery confirmation and the three-working-day return-window eligibility calculation.
6. Add return cases and the validated refund calculation.
7. Add payout creation, item reservations, manager approval, external transfer recording, and reconciliation.
8. Add manager finance screens and seller payout history.
9. Test duplicate payment finalisation, duplicate payout approval, overlapping payout batches, return during the window, return after window but before payout, public-holiday/weekend boundaries, refund calculation/rounding, failed transfer, partial/unknown transfer, and reconciliation retries.
10. Keep live transfer and refund actions disabled unless separately authorised and verified.

## Explicit non-goals for this design phase

- No live Paystack Transfers or automatic bank payouts.
- No real buyer charge or live refund initiated by the app.
- No hosted Supabase DDL, migration push, database reset, or migration-ledger changes.
- No claim that the internal ledger is regulated escrow custody or segregated funds.
- No edits to `main` and no merge without explicit review and approval.
