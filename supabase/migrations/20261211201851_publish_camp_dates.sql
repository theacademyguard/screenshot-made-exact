drop policy if exists "Published camp dates are public"
  on public.camp_dates;
create policy "Published camp dates are public"
  on public.camp_dates
  for select
  to anon
  using (true);