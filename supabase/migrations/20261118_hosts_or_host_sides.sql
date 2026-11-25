-- "Hosted by" may be a single line (hosts) or one line per family (hostSides).
create or replace function public._invite_errors(p jsonb)
returns text[] language plpgsql immutable set search_path = public as $$
declare e text[] := '{}'; k text; ph text;
begin
  if pg_column_size(p) > 40000 then e := e || 'config too large'; end if;
  foreach k in array array['dateLabel','city','families'] loop
    if coalesce(trim(p->>k),'') = '' then e := e || ('missing ' || k); end if;
  end loop;
  if coalesce(trim(p->>'hosts'),'') = ''
     and not coalesce(jsonb_typeof(p->'hostSides') = 'array' and jsonb_array_length(p->'hostSides') > 0, false) then
    e := e || 'missing hosts'::text;
  end if;
  if coalesce(trim(p#>>'{couple,bride}'),'') = '' or coalesce(trim(p#>>'{couple,groom}'),'') = '' then e := e || 'missing couple names'::text; end if;
  begin perform (p->>'date')::timestamptz; exception when others then e := e || 'date is not a valid date-time'::text; end;
  if p->>'date' is null then e := e || 'missing date'::text; end if;
  if jsonb_typeof(p->'events') is distinct from 'array' or jsonb_array_length(p->'events') = 0 then e := e || 'add at least one function'::text; end if;
  ph := substring(p::text from '\[[^\]"]*(?:[Yy]our|phone|[Ss]treet|PIN)[^\]"]*\]');
  if ph is not null then e := e || ('placeholder text still present: ' || ph); end if;
  return e;
end $$;
