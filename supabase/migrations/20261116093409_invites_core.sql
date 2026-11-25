-- Designs customers can pick. Adding a design = one row (plus its theme files on the site).
create table public.designs (
  key text primary key check (key ~ '^[a-z0-9-]+$'),
  label text not null,
  active boolean not null default true,
  sort int not null default 0
);
insert into public.designs (key, label, sort) values
  ('darbar','Darbar',1),('phool','Phool',2),('utsav','Utsav',3),('boho','Boho',4);
alter table public.designs enable row level security;
create policy designs_read on public.designs for select to anon, authenticated using (active);

-- One row per invite. config is the same object the theme engine renders.
create table public.invites (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,60}$'),
  theme text not null references public.designs(key),
  config jsonb not null,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  edit_key uuid not null default gen_random_uuid(),
  contact_name text,
  contact_phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
alter table public.invites enable row level security;
-- No policies: the table is reachable only through the functions below.

-- Shared validation, mirrors scripts/build.mjs check().
create or replace function public._invite_errors(p jsonb)
returns text[] language plpgsql immutable set search_path = public as $$
declare e text[] := '{}'; k text; ph text;
begin
  if pg_column_size(p) > 40000 then e := e || 'config too large'; end if;
  foreach k in array array['dateLabel','city','hosts','families'] loop
    if coalesce(trim(p->>k),'') = '' then e := e || ('missing ' || k); end if;
  end loop;
  if coalesce(trim(p#>>'{couple,bride}'),'') = '' or coalesce(trim(p#>>'{couple,groom}'),'') = '' then e := e || 'missing couple names'::text; end if;
  begin perform (p->>'date')::timestamptz; exception when others then e := e || 'date is not a valid date-time'::text; end;
  if p->>'date' is null then e := e || 'missing date'::text; end if;
  if jsonb_typeof(p->'events') is distinct from 'array' or jsonb_array_length(p->'events') = 0 then e := e || 'add at least one function'::text; end if;
  ph := substring(p::text from '\[[^\]"]*(?:[Yy]our|phone|[Ss]treet|PIN)[^\]"]*\]');
  if ph is not null then e := e || ('placeholder text still present: ' || ph); end if;
  return e;
end $$;

create or replace function public._slugify(t text)
returns text language sql immutable set search_path = public as $$
  select trim(both '-' from regexp_replace(lower(coalesce(t,'')), '[^a-z0-9]+', '-', 'g'))
$$;

-- Customer submits the form: returns slug + private edit key for preview/edits.
create or replace function public.submit_invite(p_config jsonb, p_contact_name text, p_contact_phone text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare errs text[]; base text; s text; n int := 1; th text := p_config->>'theme'; r public.invites;
begin
  if not exists (select 1 from designs where key = th and active) then raise exception 'unknown design %', th; end if;
  errs := _invite_errors(p_config);
  if array_length(errs,1) > 0 then raise exception 'INVALID: %', array_to_string(errs,'; '); end if;
  if coalesce(trim(p_contact_phone),'') !~ '^[0-9+ ]{10,15}$' then raise exception 'INVALID: your WhatsApp number'; end if;
  base := left(_slugify((p_config#>>'{couple,bride}') || '-' || (p_config#>>'{couple,groom}')), 50);
  if length(base) < 3 then base := 'invite'; end if;
  s := base;
  while exists (select 1 from invites where slug = s) or exists (select 1 from designs where key = s)
        or s in ('start','api','engine','themes','invites','landing','og','p','index','render') loop
    n := n + 1; s := base || '-' || n;
  end loop;
  insert into invites (slug, theme, config, contact_name, contact_phone)
    values (s, th, p_config - 'demoBanner' - 'demoSwitcher', left(p_contact_name,80), trim(p_contact_phone))
    returning * into r;
  return jsonb_build_object('slug', r.slug, 'key', r.edit_key);
end $$;

-- Customer edits their own invite with the private key (works before and after publishing).
create or replace function public.update_invite(p_slug text, p_key uuid, p_config jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare errs text[]; th text := p_config->>'theme';
begin
  if not exists (select 1 from invites where slug = p_slug and edit_key = p_key) then raise exception 'not found'; end if;
  if not exists (select 1 from designs where key = th and active) then raise exception 'unknown design %', th; end if;
  errs := _invite_errors(p_config);
  if array_length(errs,1) > 0 then raise exception 'INVALID: %', array_to_string(errs,'; '); end if;
  update invites set config = p_config - 'demoBanner' - 'demoSwitcher', theme = th, updated_at = now()
    where slug = p_slug and edit_key = p_key;
  return jsonb_build_object('slug', p_slug);
end $$;

-- Page renderer: published invites for everyone; drafts only with the key.
create or replace function public.get_invite(p_slug text, p_key uuid default null)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('config', config, 'status', status, 'theme', theme, 'editable', (p_key is not null and edit_key = p_key))
  from invites
  where slug = p_slug and status <> 'archived' and (status = 'published' or (p_key is not null and edit_key = p_key))
$$;

revoke all on function public.submit_invite(jsonb,text,text), public.update_invite(text,uuid,jsonb), public.get_invite(text,uuid), public._invite_errors(jsonb), public._slugify(text) from public;
grant execute on function public.submit_invite(jsonb,text,text), public.update_invite(text,uuid,jsonb), public.get_invite(text,uuid) to anon, authenticated;

-- Photos: public bucket, small webp/jpeg only, uploads into u/ only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos','photos', true, 512000, array['image/webp','image/jpeg']);
create policy photos_upload on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'photos' and name like 'u/%');
