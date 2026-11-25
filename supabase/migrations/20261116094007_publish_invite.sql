-- Owner-only: make a paid invite public. Run from the Supabase SQL editor:
--   select publish_invite('aanya-kabir');
create or replace function public.publish_invite(p_slug text)
returns text language plpgsql security definer set search_path = public as $$
begin
  update invites set status = 'published', published_at = coalesce(published_at, now()) where slug = p_slug;
  if not found then raise exception 'no invite %', p_slug; end if;
  return 'https://invites.picnicstories.com/' || p_slug;
end $$;
revoke all on function public.publish_invite(text) from public, anon, authenticated;
