-- Where each invite came from (e.g. the 23 Nov launch email), so a preview or payment can be tied to a campaign.
-- Filled once by /start right after submit_invite, from the first campaign link the visitor arrived on (kept 30 days
-- in their browser). First touch wins: later calls never overwrite it. Never shown on the public invite page.
alter table public.invites
  add column if not exists utm_source   text check (utm_source   is null or length(utm_source)   <= 60),
  add column if not exists utm_medium   text check (utm_medium   is null or length(utm_medium)   <= 60),
  add column if not exists utm_campaign text check (utm_campaign is null or length(utm_campaign) <= 80),
  add column if not exists landing_path text check (landing_path is null or length(landing_path) <= 80);

create or replace function public.set_invite_source(p_slug text, p_key uuid, p_source text, p_medium text, p_campaign text, p_landing text)
returns void language plpgsql security definer set search_path = public as $$
declare
  -- Keep only plain tag characters, so nothing odd from a URL lands in the table.
  s text := nullif(left(regexp_replace(coalesce(p_source,   ''), '[^A-Za-z0-9_.-]', '', 'g'), 60), '');
  m text := nullif(left(regexp_replace(coalesce(p_medium,   ''), '[^A-Za-z0-9_.-]', '', 'g'), 60), '');
  c text := nullif(left(regexp_replace(coalesce(p_campaign, ''), '[^A-Za-z0-9_.-]', '', 'g'), 80), '');
  l text := nullif(left(regexp_replace(coalesce(p_landing,  ''), '[^A-Za-z0-9_./-]', '', 'g'), 80), '');
begin
  if s is null then return; end if;
  update invites set utm_source = s, utm_medium = m, utm_campaign = c, landing_path = l
    where slug = p_slug and edit_key = p_key and utm_source is null;
end $$;
revoke all on function public.set_invite_source(text,uuid,text,text,text,text) from public;
grant execute on function public.set_invite_source(text,uuid,text,text,text,text) to anon, authenticated;
