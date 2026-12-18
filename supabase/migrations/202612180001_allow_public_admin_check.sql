-- Anonymous listing reads evaluate policies that call this function.
-- For unauthenticated requests auth.uid() is null, so the function returns false.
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

revoke all on function public.preluvd_is_admin() from public, anon, authenticated;
grant execute on function public.preluvd_is_admin() to anon, authenticated;

do $$
begin
  if to_regprocedure('private.preluvd_is_admin()') is not null then
    execute 'grant execute on function private.preluvd_is_admin() to anon, authenticated';
  end if;
end
$$;
