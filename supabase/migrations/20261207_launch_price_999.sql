-- Launch price cut ₹1,999 -> ₹999 (2026-12-07). Still switches to ₹3,999 at 00:00 IST on 1 Jan 2027.
-- Applied live via apply_migration on 2026-12-07.
create or replace function public.invite_pricing(p_at timestamptz default now())
returns jsonb language sql stable set search_path = public as $$
  select jsonb_build_object(
    'amount_paise',  case when p_at < timestamptz '2027-01-01 00:00:00+05:30' then 99900 else 399900 end,
    'regular_paise', 399900,
    'is_launch',     p_at < timestamptz '2027-01-01 00:00:00+05:30',
    'launch_ends',   '2026-12-31',
    'launch_ends_label', '31 December')
$$;
