-- Customer email (optional, set from /start after submit) so we can send them their links after payment.
-- Kept OUT of config on purpose: config is rendered into the public invite page.
alter table public.invites add column if not exists contact_email text
  check (contact_email is null or contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

create or replace function public.set_invite_email(p_slug text, p_key uuid, p_email text)
returns void language plpgsql security definer set search_path = public as $$
declare e text := nullif(lower(trim(p_email)), '');
begin
  if e is not null and (length(e) > 120 or e !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception 'INVALID: your email address';
  end if;
  update invites set contact_email = e, updated_at = now() where slug = p_slug and edit_key = p_key;
  if not found then raise exception 'not found'; end if;
end $$;
revoke all on function public.set_invite_email(text,uuid,text) from public;
grant execute on function public.set_invite_email(text,uuid,text) to anon, authenticated;

-- Same contract as before, plus what the sale emails need on the FIRST (already=false) call only.
create or replace function public.mark_order_paid(p_order_id text, p_payment_id text, p_amount int, p_via text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare o public.orders; i public.invites;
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
    where id = o.invite_id and status <> 'archived'
    returning * into i;
  return jsonb_build_object('known', true, 'already', false, 'slug', o.slug,
    'notify', jsonb_build_object(
      'amount_paise', o.amount_paise, 'mode', o.mode, 'payment_id', p_payment_id, 'order_id', p_order_id, 'via', p_via,
      'edit_key', i.edit_key, 'contact_name', i.contact_name, 'contact_phone', i.contact_phone,
      'contact_email', i.contact_email, 'bride', i.config#>>'{couple,bride}', 'groom', i.config#>>'{couple,groom}',
      'date_label', i.config->>'dateLabel', 'city', i.config->>'city'));
end $$;
revoke all on function public.mark_order_paid(text,text,int,text) from public, anon, authenticated;
grant execute on function public.mark_order_paid(text,text,int,text) to service_role;
