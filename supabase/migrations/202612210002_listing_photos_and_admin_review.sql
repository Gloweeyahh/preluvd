alter table public.listings enable row level security;
alter table public.listing_photos enable row level security;
alter table public.listing_photos add column if not exists storage_path text;

drop policy if exists "listings_admin_update" on public.listings;
create policy "listings_admin_update"
on public.listings for update to authenticated
using (public.preluvd_is_admin())
with check (public.preluvd_is_admin());

grant update (listed_price, status) on table public.listings to authenticated;

drop policy if exists "listings_delete_owner_pending" on public.listings;
create policy "listings_delete_owner_pending"
on public.listings for delete to authenticated
using (
  seller_id = (select auth.uid())
  and status = 'pending'
);

grant delete on table public.listings to authenticated;

drop policy if exists "listing_photos_read_visible" on public.listing_photos;
create policy "listing_photos_read_visible"
on public.listing_photos for select to authenticated
using (
  exists (
    select 1
    from public.listings l
    where l.id = listing_id
      and (
        l.status = 'live'
        or l.seller_id = (select auth.uid())
        or public.preluvd_is_admin()
      )
  )
);

drop policy if exists "listing_photos_read_live_public" on public.listing_photos;
create policy "listing_photos_read_live_public"
on public.listing_photos for select to anon
using (
  exists (
    select 1
    from public.listings l
    where l.id = listing_id
      and l.status = 'live'
  )
);

drop policy if exists "listing_photos_insert_owner" on public.listing_photos;
create policy "listing_photos_insert_owner"
on public.listing_photos for insert to authenticated
with check (
  exists (
    select 1
    from public.listings l
    where l.id = listing_id
      and l.seller_id = (select auth.uid())
      and l.status = 'pending'
  )
);

grant select (id, listing_id, url, is_cover) on table public.listing_photos to anon;
grant select (id, listing_id, url, storage_path, is_cover)
on table public.listing_photos to authenticated;
grant insert (listing_id, url, storage_path, is_cover)
on table public.listing_photos to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'listing-photos',
  'listing-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "listing_photo_objects_upload_owner" on storage.objects;
create policy "listing_photo_objects_upload_owner"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'listing-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

drop policy if exists "listing_photo_objects_delete_unlinked_owner" on storage.objects;
create policy "listing_photo_objects_delete_unlinked_owner"
on storage.objects for delete to authenticated
using (
  bucket_id = 'listing-photos'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and not exists (
    select 1
    from public.listing_photos photo
    where photo.storage_path = name
  )
);
