-- Phase 2 (quick preview): a draft made from the 6-field quick step carries config._quick = true and
-- sample text in every section the customer hasn't filled in yet. It must never be paid for (paying
-- publishes it), so prepare_order refuses it; the customer finishes it in the full form first, and
-- update_invite saves the full form's config, which has no _quick key.
-- Only change from the live definition: the `if i.config ? '_quick'` line. Signature unchanged.
-- invite-payment turns the 'incomplete' error into a 409 with a clear message (from v19); older
-- versions return a generic error, which still blocks payment.
CREATE OR REPLACE FUNCTION public.prepare_order(p_slug text, p_key uuid, p_mode text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare i public.invites; o public.orders;
begin
  select * into i from invites where slug = p_slug and edit_key = p_key and status <> 'archived';
  if not found then raise exception 'not found'; end if;
  if i.status = 'published' then return jsonb_build_object('already_live', true, 'slug', i.slug); end if;
  if i.config ? '_quick' then raise exception 'incomplete'; end if;
  select * into o from orders where invite_id = i.id and status = 'created' and mode = p_mode
    and amount_paise = invite_price_paise() order by created_at desc limit 1;
  return jsonb_build_object('already_live', false, 'invite_id', i.id, 'slug', i.slug,
    'amount', invite_price_paise(), 'contact_phone', i.contact_phone, 'contact_name', i.contact_name,
    'bride', i.config#>>'{couple,bride}', 'groom', i.config#>>'{couple,groom}',
    'open_order_id', o.razorpay_order_id);
end $function$;
