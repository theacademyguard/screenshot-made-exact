create table if not exists private.application_status_lookup_limits (
  ip_hash text primary key check (ip_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null default now(),
  attempts integer not null default 1 check (attempts > 0)
);

alter table private.application_status_lookup_limits enable row level security;
revoke all on table private.application_status_lookup_limits
  from public, anon, authenticated, service_role;

create or replace function public.consume_application_status_lookup(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_attempts integer;
begin
  if p_ip_hash !~ '^[0-9a-f]{64}$' then
    return false;
  end if;

  insert into private.application_status_lookup_limits as limits (
    ip_hash,
    window_started_at,
    attempts
  )
  values (p_ip_hash, now(), 1)
  on conflict (ip_hash) do update
  set
    window_started_at = case
      when limits.window_started_at <= now() - interval '15 minutes' then now()
      else limits.window_started_at
    end,
    attempts = case
      when limits.window_started_at <= now() - interval '15 minutes' then 1
      else limits.attempts + 1
    end
  returning attempts into current_attempts;

  delete from private.application_status_lookup_limits
  where window_started_at < now() - interval '1 day';

  return current_attempts <= 5;
end;
$$;

revoke all on function public.consume_application_status_lookup(text)
  from public, anon, authenticated;
grant execute on function public.consume_application_status_lookup(text) to service_role;
