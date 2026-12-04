-- Follow-up email to people who made an invite preview but have not published.
-- Applied live 2026-12-02 as three migrations: invite_followup_email, invite_followup_candidates,
-- invite_followup_claim_release. Used by edge fns invite-followup and invite-unsubscribe.
alter table public.invites add column if not exists followup_sent_at timestamptz;

create table if not exists public.email_optouts (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now(),
  source text
);
alter table public.email_optouts enable row level security;
-- no policies: only service_role (edge functions) can read/write.

-- Shared secret for the cron -> invite-followup call, kept in Vault.
do $$
begin
  if not exists (select 1 from vault.secrets where name = 'invite_followup_cron_secret') then
    perform vault.create_secret(encode(gen_random_bytes(24), 'hex'), 'invite_followup_cron_secret', 'cron -> invite-followup');
  end if;
end $$;

create or replace function public.verify_invite_cron_secret(p text)
returns boolean language sql security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets
                 where name = 'invite_followup_cron_secret' and decrypted_secret = p);
$$;
revoke all on function public.verify_invite_cron_secret(text) from public, anon, authenticated;
grant execute on function public.verify_invite_cron_secret(text) to service_role;

-- One row per email address that should get the preview follow-up now.
create or replace function public.invite_followup_candidates(p_min_age interval default interval '20 hours', p_limit int default 100)
returns table (id uuid, slug text, email text)
language sql security definer set search_path = '' as $$
  with e as (
    select i.*, lower(trim(i.contact_email)) em,
           right(regexp_replace(coalesce(i.contact_phone,''),'\D','','g'),10) p10
    from public.invites i
    where i.contact_email is not null
  ),
  bad as (  -- any address that already published, already got the email, or opted out
    select em from e where status = 'published' or followup_sent_at is not null
    union select email from public.email_optouts
  )
  select distinct on (e.em) e.id, e.slug, e.em
  from e
  where e.status = 'draft'
    and e.created_at <= now() - p_min_age
    and e.em not in (select em from bad)
    and e.p10 not in ('7742363777','7425055501','9773703982')
    and coalesce(e.contact_name,'') !~* '^test'
    and e.slug not like 'livetest%'
  order by e.em, e.created_at desc
  limit p_limit;
$$;
revoke all on function public.invite_followup_candidates(interval, int) from public, anon, authenticated;
grant execute on function public.invite_followup_candidates(interval, int) to service_role;

-- Exact (case/space-insensitive) claim of an address. Returns the claimed rows.
create or replace function public.claim_invite_followup(p_email text, p_at timestamptz)
returns setof public.invites language sql security definer set search_path = '' as $$
  update public.invites set followup_sent_at = p_at
  where lower(trim(contact_email)) = lower(trim(p_email)) and followup_sent_at is null
  returning *;
$$;
create or replace function public.release_invite_followup(p_email text, p_at timestamptz)
returns void language sql security definer set search_path = '' as $$
  update public.invites set followup_sent_at = null
  where lower(trim(contact_email)) = lower(trim(p_email)) and followup_sent_at = p_at;
$$;
revoke all on function public.claim_invite_followup(text, timestamptz) from public, anon, authenticated;
revoke all on function public.release_invite_followup(text, timestamptz) from public, anon, authenticated;
grant execute on function public.claim_invite_followup(text, timestamptz) to service_role;
grant execute on function public.release_invite_followup(text, timestamptz) to service_role;
