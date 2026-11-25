-- Payments for invites (Razorpay). One row per Razorpay order. Paying publishes the invite.
-- Reachable only by the edge functions (service role); no RLS policies on purpose.
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  invite_id uuid not null references public.invites(id),
  slug text not null,
  amount_paise int not null check (amount_paise > 0),
  currency text not null default 'INR',
  mode text not null check (mode in ('test','live')),
  razorpay_order_id text not null unique,
  razorpay_payment_id text unique,
  status text not null default 'created' check (status in ('created','paid')),
  paid_via text check (paid_via in ('checkout','webhook')),
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index orders_invite_idx on public.orders(invite_id);
alter table public.orders enable row level security;

-- The one place the price lives.
create or replace function public.invite_price_paise()
returns int language sql immutable set search_path = public as $$ select 199900 $$;

-- Step 1 (create-order): check the edit key, return what to charge and any open order to reuse.
-- Reusing the open order means two tabs can never take two payments: Razorpay accepts one payment per order.
create or replace function public.prepare_order(p_slug text, p_key uuid, p_mode text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare i public.invites; o public.orders;
begin
  select * into i from invites where slug = p_slug and edit_key = p_key and status <> 'archived';
  if not found then raise exception 'not found'; end if;
  if i.status = 'published' then return jsonb_build_object('already_live', true, 'slug', i.slug); end if;
  select * into o from orders where invite_id = i.id and status = 'created' and mode = p_mode
    and amount_paise = invite_price_paise() order by created_at desc limit 1;
  return jsonb_build_object('already_live', false, 'invite_id', i.id, 'slug', i.slug,
    'amount', invite_price_paise(), 'contact_phone', i.contact_phone, 'contact_name', i.contact_name,
    'bride', i.config#>>'{couple,bride}', 'groom', i.config#>>'{couple,groom}',
    'open_order_id', o.razorpay_order_id);
end $$;

-- Step 2 (create-order): remember the Razorpay order we just made.
create or replace function public.record_order(p_invite_id uuid, p_order_id text, p_amount int, p_mode text)
returns void language sql security definer set search_path = public as $$
  insert into orders (invite_id, slug, amount_paise, mode, razorpay_order_id)
  select id, slug, p_amount, p_mode, p_order_id from invites where id = p_invite_id
$$;

-- Step 3 (verify-payment or webhook, whichever is first): mark paid and make the invite live.
-- Safe to call twice; returns known=false for payments that are not invite orders (e.g. picnic bookings).
create or replace function public.mark_order_paid(p_order_id text, p_payment_id text, p_amount int, p_via text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.orders;
begin
  select * into o from orders where razorpay_order_id = p_order_id for update;
  if not found then return jsonb_build_object('known', false); end if;
  if o.status = 'paid' then
    return jsonb_build_object('known', true, 'already', true, 'slug', o.slug,
      'same_payment', o.razorpay_payment_id = p_payment_id);
  end if;
  if p_amount <> o.amount_paise then
    raise exception 'amount mismatch on %: paid % expected %', p_order_id, p_amount, o.amount_paise;
  end if;
  update orders set status = 'paid', razorpay_payment_id = p_payment_id, paid_at = now(), paid_via = p_via
    where id = o.id;
  update invites set status = 'published', published_at = coalesce(published_at, now()), updated_at = now()
    where id = o.invite_id and status <> 'archived';
  return jsonb_build_object('known', true, 'already', false, 'slug', o.slug);
end $$;

revoke all on function public.invite_price_paise(), public.prepare_order(text,uuid,text),
  public.record_order(uuid,text,int,text), public.mark_order_paid(text,text,int,text) from public, anon, authenticated;
grant execute on function public.prepare_order(text,uuid,text), public.record_order(uuid,text,int,text),
  public.mark_order_paid(text,text,int,text), public.invite_price_paise() to service_role;
