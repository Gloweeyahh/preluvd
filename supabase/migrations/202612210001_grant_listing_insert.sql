alter table public.listings enable row level security;

drop policy if exists "listings_insert_owner_pending" on public.listings;
create policy "listings_insert_owner_pending"
on public.listings for insert to authenticated
with check (
  seller_id = (select auth.uid())
  and status = 'pending'
);

-- Grant only the columns used by the listing action; RLS enforces ownership and pending status.
grant insert (
  seller_id,
  title,
  description,
  category,
  condition,
  size,
  price,
  listed_price,
  status
)
on table public.listings
to authenticated;
