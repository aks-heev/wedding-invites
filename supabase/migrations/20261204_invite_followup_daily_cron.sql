-- Applied live 2026-12-04. Daily 05:40 UTC = 11:10 IST. Emails previews made 20+ hours ago,
-- one per address, never twice (see 20261202_invite_followup_email.sql + fn invite-followup).
create extension if not exists pg_cron;
select cron.schedule(
  'invite-followup-daily',
  '40 5 * * *',
  $job$
  select net.http_post(
    url := 'https://kfrizcbhlfqilkadxfem.supabase.co/functions/v1/invite-followup',
    body := '{"min_age_hours":20,"limit":100}'::jsonb,
    headers := jsonb_build_object('Content-Type','application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'invite_followup_cron_secret')),
    timeout_milliseconds := 140000
  );
  $job$
);
