create table if not exists public.application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  author_user_id uuid,
  note text not null,
  created_at timestamptz not null default now(),
  constraint application_notes_note_not_empty check (length(trim(note)) > 0)
);

alter table public.application_notes enable row level security;

create policy "Authorized staff view application notes"
  on public.application_notes
  for select
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer']));

create policy "Authorized staff manage application notes"
  on public.application_notes
  for all
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer']))
  with check (private.has_ag_role(array['super_admin', 'admin', 'reviewer']));

create table if not exists public.camp_dates (
  id uuid primary key default gen_random_uuid(),
  camp_date date not null unique,
  created_by uuid,
  created_at timestamptz not null default now()
);

alter table public.camp_dates enable row level security;

create policy "Staff view camp dates"
  on public.camp_dates
  for select
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer']));

create policy "Published camp dates are public"
  on public.camp_dates
  for select
  to anon
  using (true);

create policy "Admins manage camp dates"
  on public.camp_dates
  for all
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin']))
  with check (private.has_ag_role(array['super_admin', 'admin']));

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text,
  email text not null,
  subject text not null,
  message text not null,
  status text not null default 'submitted',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid,
  constraint contact_messages_full_name_not_empty check (length(trim(full_name)) > 0),
  constraint contact_messages_email_not_empty check (length(trim(email)) > 0),
  constraint contact_messages_subject_not_empty check (length(trim(subject)) > 0),
  constraint contact_messages_message_not_empty check (length(trim(message)) > 0),
  constraint contact_messages_status_check
    check (status in ('submitted', 'under_review', 'responded', 'closed'))
);

alter table public.contact_messages enable row level security;

create policy "Authorized staff view contact messages"
  on public.contact_messages
  for select
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer']));

create policy "Authorized staff update contact messages"
  on public.contact_messages
  for update
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer']))
  with check (private.has_ag_role(array['super_admin', 'admin', 'reviewer']));

drop policy if exists "Restricted staff view sensitive application details"
  on public.application_details;
create policy "Authorized staff view sensitive application details"
  on public.application_details
  for select
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer']));

drop policy if exists "Restricted staff view application documents"
  on public.application_documents;
create policy "Authorized staff view application documents"
  on public.application_documents
  for select
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer']));

drop policy if exists "Admins view audit logs"
  on public.audit_logs;
create policy "Authorized staff view audit logs"
  on public.audit_logs
  for select
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer']));

create policy "Authorized staff insert audit logs"
  on public.audit_logs
  for insert
  to authenticated
  with check (private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer']));

drop policy if exists "Authorized staff view health details"
  on public.application_health_details;
create policy "Authorized staff view health details"
  on public.application_health_details
  for select
  to authenticated
  using (private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer']));

drop policy if exists "Authorized staff read private Academy Guards files"
  on storage.objects;
create policy "Authorized staff read private Academy Guards files"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id in ('application-documents', 'personnel-photos')
    and private.has_ag_role(array['super_admin', 'admin', 'reviewer', 'records_officer'])
  );