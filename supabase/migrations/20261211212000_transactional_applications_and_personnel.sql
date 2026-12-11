create table if not exists private.personnel_number_sequence (
  id boolean primary key default true,
  last_number bigint not null default 0
);

insert into private.personnel_number_sequence (id, last_number)
values (true, 0)
on conflict (id) do nothing;

create unique index if not exists application_details_nin_unique
  on public.application_details (nin);

create unique index if not exists personnel_source_application_unique
  on public.personnel (source_application_id)
  where source_application_id is not null;

create table if not exists public.personnel_history (
  id uuid primary key default gen_random_uuid(),
  personnel_id uuid not null references public.personnel(id) on delete cascade,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  performed_by uuid,
  created_at timestamptz not null default now()
);

alter table public.personnel_history enable row level security;

drop policy if exists "Authorized staff view personnel history"
  on public.personnel_history;
create policy "Authorized staff view personnel history"
  on public.personnel_history
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );

grant select on public.personnel_history to authenticated;
grant insert on public.personnel_history to authenticated;

create or replace function public.submit_application(
  p_reference_number text,
  p_application_type text,
  p_applicant_name text,
  p_phone text,
  p_email text,
  p_form_data jsonb,
  p_nin text,
  p_health_data jsonb,
  p_health_consent boolean
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_application_id uuid;
  v_email text;
begin
  if p_application_type not in ('recruitment', 'regularization', 'camp_volunteer', 'volunteer') then
    raise exception 'Invalid application type';
  end if;
  if p_nin !~ '^[0-9]{11}$' then
    raise exception 'Invalid NIN';
  end if;
  if exists (
    select 1 from public.application_details
    where nin = p_nin
  ) then
    raise exception 'duplicate application';
  end if;

  v_email := nullif(trim(p_email), '');
  insert into public.applications (
    reference_number,
    application_type,
    applicant_name,
    phone,
    email,
    status
  )
  values (
    p_reference_number,
    case
      when p_application_type = 'volunteer' then 'camp_volunteer'
      else p_application_type
    end,
    btrim(p_applicant_name),
    btrim(p_phone),
    v_email,
    'submitted'
  )
  returning id into v_application_id;

  insert into public.application_details (
    application_id,
    form_data,
    nin,
    contains_health_information,
    consent_version,
    consented_at
  )
  values (
    v_application_id,
    p_form_data,
    p_nin,
    p_health_consent,
    '2026-12-11',
    case when p_health_consent then now() else null end
  );

  if p_health_consent then
    insert into public.application_health_details (
      application_id,
      health_data,
      explicit_consent,
      consented_at
    )
    values (v_application_id, p_health_data, true, now());
  end if;

  return v_application_id;
end;
$$;

revoke all on function public.submit_application(text,text,text,text,text,jsonb,text,jsonb,boolean)
  from public, anon, authenticated;
grant execute on function public.submit_application(text,text,text,text,text,jsonb,text,jsonb,boolean)
  to service_role;

create or replace function public.approve_application_and_create_personnel(p_application_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_application public.applications%rowtype;
  v_personnel_id uuid;
  v_personnel_number text;
  v_personnel_type text;
  v_last bigint;
begin
  if not private.is_active_ag_role(array['super_admin', 'admin', 'reviewer']) then
    raise exception 'Not authorised';
  end if;

  select * into v_application
  from public.applications
  where id = p_application_id
  for update;

  if not found then raise exception 'Application not found'; end if;
  if v_application.application_type = 'camp_volunteer' then
    raise exception 'Camp volunteers cannot become permanent personnel';
  end if;
  if v_application.status <> 'approved' then
    raise exception 'Application must be approved first';
  end if;

  select id into v_personnel_id
  from public.personnel
  where source_application_id = p_application_id;
  if found then return v_personnel_id; end if;

  update private.personnel_number_sequence
  set last_number = last_number + 1
  where id = true
  returning last_number into v_last;

  v_personnel_number := 'AG-' || to_char(v_last, 'FM000000');
  v_personnel_type := case
    when v_application.application_type = 'regularization'
      then 'regularized_member'
    else 'member'
  end;

  insert into public.personnel (
    personnel_number,
    source_application_id,
    full_name,
    phone,
    email,
    branch_id,
    personnel_type,
    status,
    joined_at
  )
  values (
    v_personnel_number,
    p_application_id,
    v_application.applicant_name,
    v_application.phone,
    v_application.email,
    v_application.branch_id,
    v_personnel_type,
    'active',
    now()
  )
  returning id into v_personnel_id;

  insert into public.personnel_history (
    personnel_id,
    action,
    details,
    performed_by
  )
  values (
    v_personnel_id,
    'personnel_created',
    jsonb_build_object('source_application_id', p_application_id),
    auth.uid()
  );

  return v_personnel_id;
end;
$$;

revoke all on function public.approve_application_and_create_personnel(uuid)
  from public, anon, authenticated;
grant execute on function public.approve_application_and_create_personnel(uuid) to authenticated;

grant select on public.personnel to authenticated;
grant update (full_name, phone, email, branch_id, personnel_type, status, joined_at) on public.personnel to authenticated;
alter table public.personnel enable row level security;

drop policy if exists "Active staff view personnel"
  on public.personnel;
create policy "Active staff view personnel"
  on public.personnel
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );

drop policy if exists "Administrators edit personnel"
  on public.personnel;
create policy "Administrators edit personnel"
  on public.personnel
  for update
  to authenticated
  using (private.is_active_ag_role(array['super_admin', 'admin']))
  with check (private.is_active_ag_role(array['super_admin', 'admin']));

grant select, insert, update on public.branches to authenticated;
alter table public.branches enable row level security;

drop policy if exists "Active staff view branches"
  on public.branches;
create policy "Active staff view branches"
  on public.branches
  for select
  to authenticated
  using (
    private.is_active_ag_role(
      array['super_admin', 'admin', 'reviewer', 'records_officer']
    )
  );

drop policy if exists "Administrators manage branches"
  on public.branches;
create policy "Administrators manage branches"
  on public.branches
  for all
  to authenticated
  using (private.is_active_ag_role(array['super_admin', 'admin']))
  with check (private.is_active_ag_role(array['super_admin', 'admin']));
