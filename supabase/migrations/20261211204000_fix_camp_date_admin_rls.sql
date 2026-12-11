create or replace function private.can_manage_camp_dates()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles as profile
    where profile.user_id = (select auth.uid())
      and profile.is_active is true
      and profile.role::text in ('super_admin', 'admin')
  );
$$;

revoke all on function private.can_manage_camp_dates() from public, anon;
grant execute on function private.can_manage_camp_dates() to authenticated;

drop policy if exists "Admins manage camp dates"
  on public.camp_dates;

create policy "Admins manage camp dates"
  on public.camp_dates
  for all
  to authenticated
  using (private.can_manage_camp_dates())
  with check (private.can_manage_camp_dates());
