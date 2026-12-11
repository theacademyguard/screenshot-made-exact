create or replace function private.is_active_ag_role(allowed_roles text[])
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
      and profile.role::text = any (allowed_roles)
  );
$$;

revoke all on function private.is_active_ag_role(text[]) from public, anon;
grant execute on function private.is_active_ag_role(text[]) to authenticated;

grant select on public.applications to authenticated;
grant update (status, reviewed_at, reviewed_by) on public.applications to authenticated;
alter table public.applications enable row level security;

drop policy if exists "Active staff can view applications"
  on public.applications;
drop policy if exists "Active staff can update application status"
  on public.applications;

create policy "Active staff can view applications"
  on public.applications
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );

create policy "Active staff can update application status"
  on public.applications
  for update
  to authenticated
  using (private.is_active_ag_role(array['super_admin', 'admin', 'reviewer']))
  with check (private.is_active_ag_role(array['super_admin', 'admin', 'reviewer']));

grant select on public.application_details to authenticated;
drop policy if exists "Authorized staff view sensitive application details"
  on public.application_details;
create policy "Authorized staff view sensitive application details"
  on public.application_details
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );

grant select on public.application_documents to authenticated;
drop policy if exists "Authorized staff view application documents"
  on public.application_documents;
create policy "Authorized staff view application documents"
  on public.application_documents
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );

grant select on public.application_health_details to authenticated;
drop policy if exists "Authorized staff view health details"
  on public.application_health_details;
create policy "Authorized staff view health details"
  on public.application_health_details
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );

grant select, insert on public.application_notes to authenticated;
drop policy if exists "Authorized staff view application notes"
  on public.application_notes;
drop policy if exists "Authorized staff manage application notes"
  on public.application_notes;
create policy "Authorized staff view application notes"
  on public.application_notes
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );
create policy "Authorized staff manage application notes"
  on public.application_notes
  for insert
  to authenticated
  with check (
    private.is_active_ag_role(array['super_admin', 'admin', 'reviewer'])
  );

grant select, insert on public.audit_logs to authenticated;
drop policy if exists "Authorized staff view audit logs"
  on public.audit_logs;
drop policy if exists "Authorized staff insert audit logs"
  on public.audit_logs;
create policy "Authorized staff view audit logs"
  on public.audit_logs
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );
create policy "Authorized staff insert audit logs"
  on public.audit_logs
  for insert
  to authenticated
  with check (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );

drop policy if exists "Authorized staff read private Academy Guards files"
  on storage.objects;
create policy "Authorized staff read private Academy Guards files"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id in ('application-documents', 'personnel-photos')
    and private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );
