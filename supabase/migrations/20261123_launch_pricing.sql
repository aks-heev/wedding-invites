-- Launch offer: ₹1,999 for invites PAID on or before 31 Dec 2026 23:59:59 IST, ₹3,999 from 1 Jan 2027 00:00 IST.
-- One source of truth for the price: the pay flow (invite_price_paise -> prepare_order) and every page that shows
-- a price (via /rest/v1/rpc/invite_pricing) read this, so what is shown is always what is charged.
-- The switch happens by itself at midnight; nothing has to be deployed on 1 Jan.
create or replace function public.invite_pricing(p_at timestamptz default now())
returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'amount_paise',  case when p_at < timestamptz '2027-01-01 00:00:00+05:30' then 199900 else 399900 end,
    'regular_paise', 399900,
    'is_launch',     p_at < timestamptz '2027-01-01 00:00:00+05:30',
    'launch_ends',   '2026-12-31',
    'launch_ends_label', '31 December')
$$;
revoke all on function public.invite_pricing(timestamptz) from public;
grant execute on function public.invite_pricing(timestamptz) to anon, authenticated, service_role;

create or replace function public.invite_price_paise()
returns int language sql stable set search_path = public as $$
  select (invite_pricing()->>'amount_paise')::int
$$;
