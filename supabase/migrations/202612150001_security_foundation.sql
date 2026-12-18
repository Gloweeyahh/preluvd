-- Preluvd security foundation
-- Apply this migration in Supabase only after reviewing it against the live schema.
-- Service-role operations must still enforce authorization in application code.

create or replace function public.preluvd_is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = (select auth.uid())
      and is_admin = true
  );
$$;

revoke all on function public.preluvd_is_admin() from public;
grant execute on function public.preluvd_is_admin() to authenticated;

alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.orders enable row level security;
alter table public.escrow enable row level security;
alter table public.ratings enable row level security;
alter table public.wishlists enable row level security;
alter table public.cart_items enable row level security;
alter table public.notifications enable row level security;

-- Profiles: authenticated users may read public profile fields and update only
-- the explicitly granted safe fields. Sensitive payout data is migrated separately.
drop policy if exists "profiles_read_authenticated" on public.profiles;
create policy "profiles_read_authenticated"
on public.profiles for select to authenticated
using (true);

drop policy if exists "profiles_insert_self" on public.profiles;
create policy "profiles_insert_self"
on public.profiles for insert to authenticated
with check (id = (select auth.uid()) and coalesce(is_admin, false) = false);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

revoke update on public.profiles from authenticated;
grant update (username, full_name, avatar_url, delivery_address)
on public.profiles to authenticated;

-- Do not expose payout/bank details or privilege flags through the browser API.
revoke select on public.profiles from anon, authenticated;
grant select (id, username, full_name, avatar_url, is_seller, seller_approved, delivery_address, created_at)
on public.profiles to authenticated;

-- Listings: live items are discoverable; owners can see their own drafts;
-- administrators can review and moderate all listings.
drop policy if exists "listings_read_visible" on public.listings;
create policy "listings_read_visible"
on public.listings for select to authenticated
using (
  status = 'live'
  or seller_id = (select auth.uid())
  or public.preluvd_is_admin()
);

drop policy if exists "listings_insert_owner_pending" on public.listings;
create policy "listings_insert_owner_pending"
on public.listings for insert to authenticated
with check (
  seller_id = (select auth.uid())
  and status = 'pending'
);

drop policy if exists "listings_admin_update" on public.listings;
create policy "listings_admin_update"
on public.listings for update to authenticated
using (public.preluvd_is_admin())
with check (public.preluvd_is_admin());

-- Listing photos inherit visibility and ownership from their parent listing.
drop policy if exists "listing_photos_read_visible" on public.listing_photos;
create policy "listing_photos_read_visible"
on public.listing_photos for select to authenticated
using (
  exists (
    select 1 from public.listings l
    where l.id = listing_id
      and (l.status = 'live' or l.seller_id = (select auth.uid()) or public.preluvd_is_admin())
  )
);

drop policy if exists "listing_photos_insert_owner" on public.listing_photos;
create policy "listing_photos_insert_owner"
on public.listing_photos for insert to authenticated
with check (
  exists (
    select 1 from public.listings l
    where l.id = listing_id and l.seller_id = (select auth.uid())
  )
);

drop policy if exists "listing_photos_delete_owner_or_admin" on public.listing_photos;
create policy "listing_photos_delete_owner_or_admin"
on public.listing_photos for delete to authenticated
using (
  exists (
    select 1 from public.listings l
    where l.id = listing_id and (l.seller_id = (select auth.uid()) or public.preluvd_is_admin())
  )
);

-- Orders and escrow are read-only to clients. Trusted server workflows will
-- create and transition them only after authenticating and checking ownership.
drop policy if exists "orders_read_participants" on public.orders;
create policy "orders_read_participants"
on public.orders for select to authenticated
using (
  buyer_id = (select auth.uid())
  or seller_id = (select auth.uid())
  or public.preluvd_is_admin()
);

drop policy if exists "escrow_read_order_participants" on public.escrow;
create policy "escrow_read_order_participants"
on public.escrow for select to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_id
      and (
        o.buyer_id = (select auth.uid())
        or o.seller_id = (select auth.uid())
        or public.preluvd_is_admin()
      )
  )
);

-- Ratings are visible to signed-in users; only the buyer on a confirmed order
-- may submit a rating for that order.
drop policy if exists "ratings_read_authenticated" on public.ratings;
create policy "ratings_read_authenticated"
on public.ratings for select to authenticated
using (true);

drop policy if exists "ratings_insert_confirmed_buyer" on public.ratings;
create policy "ratings_insert_confirmed_buyer"
on public.ratings for insert to authenticated
with check (
  buyer_id = (select auth.uid())
  and exists (
    select 1 from public.orders o
    where o.id = order_id
      and o.buyer_id = (select auth.uid())
      and o.seller_id = ratings.seller_id
      and o.status = 'confirmed'
  )
);

-- User-owned utility tables.
drop policy if exists "wishlists_owner_all" on public.wishlists;
create policy "wishlists_owner_all"
on public.wishlists for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "cart_items_owner_all" on public.cart_items;
create policy "cart_items_owner_all"
on public.cart_items for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

drop policy if exists "notifications_owner_read" on public.notifications;
create policy "notifications_owner_read"
on public.notifications for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "notifications_owner_update" on public.notifications;
create policy "notifications_owner_update"
on public.notifications for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

-- Never allow browser clients to create or alter payment/escrow/order records.
revoke insert, update, delete on public.orders from anon, authenticated;
revoke insert, update, delete on public.escrow from anon, authenticated;
