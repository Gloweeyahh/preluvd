# Supabase schema and migration reconciliation

**Project:** Preluvd (`oarvvdibpamgqpkbdaqx`)  
**Compared:** live Supabase catalog and migration history against the repository's `main` migration files, with current feature work kept on `feature/escrow-seller-payout-foundation`.  
**Scope:** read-only inspection. No hosted database changes were made.

## Executive summary

The live database contains the main application schema and the expected effects of the repository's security, checkout, expiry, listing-insert, and listing-photo work. However, the migration ledger and repository filenames do not have a one-to-one history. The six live migration records use aggregate names and versions that differ from the six SQL files in GitHub.

Supabase's migration history records applied migration versions/names; it does not provide a reliable archive of the original SQL file bodies. The old SQL therefore cannot be recovered merely by listing migration history. The current schema must be reconstructed from catalog introspection or captured with the Supabase CLI's remote-schema pull workflow, then reviewed before becoming a canonical baseline.

## Live migration ledger

| Live version | Live name |
|---|---|
| `20261218133641` | `preluvd_base_schema` |
| `20261218133930` | `preluvd_security_foundation` |
| `20261218134058` | `preluvd_checkout_payment_flow` |
| `20261218134106` | `preluvd_foreign_key_indexes` |
| `20261218134142` | `preluvd_service_role_access` |
| `20261220215405` | `auto_provision_profiles_for_auth_users` |

## Repository migration files inspected

1. `202612150001_security_foundation.sql`
2. `202612150002_checkout_and_atomic_orders.sql`
3. `202612150003_checkout_expiry_guard.sql`
4. `202612180001_allow_public_admin_check.sql`
5. `202612210001_grant_listing_insert.sql`
6. `202612210002_listing_photos_and_admin_review.sql`

`supabase/schema.sql` is a baseline-style schema file, not a complete current-schema snapshot.

## Reconciliation matrix

| Repository file / concern | Live observation | Assessment |
|---|---|---|
| Security foundation | RLS is enabled on the inspected public application tables. The expected owner/participant/admin policies exist, but some live predicates have evolved from the file. | Present, with divergence |
| Checkout and atomic orders | `payment_intents` exists; `finalize_preluvd_payment` exists; unique Paystack-reference protection exists on orders. | Present |
| Checkout expiry guard | Live finalizer checks `expires_at` and marks late successful payments `refund_required`. | Present |
| Public admin helper | `public.preluvd_is_admin()` exists and is executable by anon/authenticated. | Present; security review needed |
| Private admin helper | `private.preluvd_is_admin()` also exists; multiple RLS policies call it. It is executable by anon/authenticated in the observed ACL. | Present; security review needed |
| Listing insert grant/policy | `listings_insert_owner_pending` exists. | Policy present; keep table/column grant review separate |
| Listing photos and admin review | `storage_path` exists; listing-photo policies exist; `listing-photos` bucket exists and is public. | Present, with live policy variants |
| Profile provisioning | `handle_new_user_profile()` exists and the auth-user provisioning trigger was observed in the live project. | Present |
| Foreign-key indexes | Application indexes exist, including order, listing, payment-intent, photo and escrow indexes. | Present |
| Service-role access | Service-role privileges are present on application tables. | Present; exact historical SQL is unavailable |
| `supabase/schema.sql` | Omits `payment_intents`, RLS/policies, helper functions, auth provisioning, and later indexes/changes. | Stale/incomplete as a current snapshot |

## Important live divergences and risks to resolve

### 1. Two admin helper functions are in use

Both `public.preluvd_is_admin()` and `private.preluvd_is_admin()` are security-definer functions owned by `postgres`.

- `public.preluvd_is_admin()` uses `search_path = public` and has EXECUTE granted to anon and authenticated.
- `private.preluvd_is_admin()` uses an empty search path and also has EXECUTE granted to anon and authenticated.
- Live policies call both helpers. For example, listing/order/escrow participant policies use the private helper, while listing-admin update and listing-photo visibility use the public helper.

Do not drop either helper or rewrite policies until every dependency and intended execution privilege has been reviewed. The public helper's search-path setting and the exposed EXECUTE grant deserve particular scrutiny. The private helper's grant should also be narrowed if public invocation is not required.

### 2. Escrow row state is not custody of funds

The live `finalize_preluvd_payment` function inserts an `escrow` row with status `held` after payment verification. This records an application state; it does not demonstrate that Paystack segregates or holds the funds, nor that the funds are unavailable for settlement. Do not describe this as provider-held escrow until the payment-provider settlement model is confirmed.

### 3. Payout bank details are stored on profiles

The live `profiles` table contains `paystack_recipient_code`, `bank_name`, `bank_code`, `account_number`, and `account_name`. Authenticated profile access is column-restricted in the current grant setup, but these fields remain sensitive and should be reviewed before payout work. Prefer keeping raw account details out of routine profile reads and using server-side provider recipient references.

### 4. The repository baseline is not reproducible as-is

The current `supabase/schema.sql` is not a full dump of the live schema and should not be used as the sole basis for a fresh environment. Do not add a fake/no-op migration to make the migration ledger appear aligned. Do not rename historical migrations that may already be tracked or applied.

## Recommended safe recovery workflow

1. Keep this reconciliation on a feature branch; do not edit `main` directly.
2. Capture the live schema with the Supabase CLI's `db pull` workflow in a local working copy, using the explicit linked project ref. Review the generated SQL before committing it. Supabase documents that this creates a remote-schema baseline migration and records it as applied in the remote migration history.
3. Pull custom `auth` and `storage` schema objects separately only if required, and document bucket configuration separately; bucket rows/configuration are not equivalent to ordinary DDL.
4. Compare the pulled baseline against the six repository migrations and the six live migration records. Preserve the existing ledger; do not blindly push or reset.
5. Once the baseline is reviewed, establish a clean forward-only migration process for new payout/escrow changes. Test the full migration chain against a disposable local database before any hosted deployment.
6. Resolve the admin-helper privileges and the true Paystack funds-flow model before enabling any seller transfer or escrow release.

## Explicitly not done

- No SQL/DDL was executed against the live project.
- No migrations were applied, renamed, deleted, or marked as applied.
- No database reset, push, or schema change was performed.
- No live Paystack settings or transfers were touched.

## References

- [Supabase local development workflow](https://supabase.com/docs/guides/local-development/cli-workflows)
- [Supabase database migrations](https://supabase.com/docs/guides/local-development/database-migrations)
- [Supabase changelog](https://supabase.com/changelog.md)
