grant select on public.camp_dates to anon, authenticated;
grant insert, update, delete on public.camp_dates to authenticated;

grant select, insert, update, delete on public.application_notes to authenticated;

grant select, insert on public.audit_logs to authenticated;

grant select, update on public.contact_messages to authenticated;

grant select on public.application_health_details to authenticated;
grant select on public.application_details to authenticated;
grant select on public.application_documents to authenticated;