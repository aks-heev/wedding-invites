-- Email team@picnicstories.com when an invite preview is made (any new invites row), so the couple
-- can be followed up on WhatsApp the same day. The trigger only hands the new row's id to the
-- invite-lead-alert edge function (pg_net, async: the customer's submit never waits on it).
-- The function reads the row itself and claims lead_alert_at, so each invite alerts at most once,
-- and only within 15 minutes of being created.
create extension if not exists pg_net with schema extensions;

alter table public.invites add column if not exists lead_alert_at timestamptz;

create or replace function public.invite_lead_alert_notify()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
begin
  -- Public anon key (the same one the website ships); the function is deployed with verify_jwt=true.
  perform net.http_post(
    url := 'https://kfrizcbhlfqilkadxfem.supabase.co/functions/v1/invite-lead-alert',
    body := jsonb_build_object('id', new.id),
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'apikey', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtmcml6Y2JobGZxaWxrYWR4ZmVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4MTcyMjAsImV4cCI6MjExMDM5MzIyMH0.TEnyFBQEAt6MagQuCFUFzQXqrAR329jpR4cRI1W4OL0',
      'Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imtmcml6Y2JobGZxaWxrYWR4ZmVtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ4MTcyMjAsImV4cCI6MjExMDM5MzIyMH0.TEnyFBQEAt6MagQuCFUFzQXqrAR329jpR4cRI1W4OL0'),
    timeout_milliseconds := 20000);
  return new;
exception when others then
  -- An alert problem must never stop an invite from being saved.
  raise warning 'invite_lead_alert_notify: %', sqlerrm;
  return new;
end $$;

revoke execute on function public.invite_lead_alert_notify() from public, anon, authenticated;

drop trigger if exists on_invite_insert_alert on public.invites;
create trigger on_invite_insert_alert
  after insert on public.invites
  for each row execute function public.invite_lead_alert_notify();
