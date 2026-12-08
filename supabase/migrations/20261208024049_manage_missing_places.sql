create table private.catalog_search_links (
 query_key text primary key check (length(query_key) between 3 and 110),
 place_id uuid not null references private.catalog_places(id) on delete cascade
);
create index catalog_search_links_place on private.catalog_search_links(place_id);
alter table private.catalog_search_links enable row level security;
revoke all on private.catalog_search_links from public, anon, authenticated;

create or replace function private.missing_place_registered(q text) returns boolean
language sql stable set search_path = '' as $$
 select exists(select 1 from private.catalog_search_links where query_key = q)
 or exists(select 1 from private.catalog_places c where c.name_key = q
  or exists(select 1 from unnest(c.aliases) a where private.catalog_normalize(a) = q))
$$;

create function private.manage_missing_place(action text, search_key text, target_place_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare linked_place_id uuid;
begin
 if private.my_role() is distinct from 'admin' then
  raise exception 'Solo administradores' using errcode = '42501';
 end if;
 if search_key is null or length(search_key) not between 3 and 110
    or search_key <> private.catalog_normalize(search_key) then
  raise exception 'Búsqueda inválida.' using errcode = '22023';
 end if;

 -- Las acciones sobre una misma búsqueda se ejecutan en orden aunque haya varios administradores.
 perform pg_advisory_xact_lock(hashtextextended(search_key, 1));
 if action = 'delete' then
  delete from private.missing_place_searches where query_key = search_key;
  return;
 end if;
 if action is distinct from 'associate' or target_place_id is null then
  raise exception 'Selecciona un lugar registrado.' using errcode = '22023';
 end if;

 select place_id into linked_place_id from private.catalog_search_links where query_key = search_key;
 if linked_place_id = target_place_id then return; end if;
 if private.missing_place_registered(search_key) then
  raise exception 'Esta búsqueda ya está resuelta. Actualiza el listado.' using errcode = '23505';
 end if;
 if not exists(select 1 from private.missing_place_searches where query_key = search_key) then
  raise exception 'Esta búsqueda ya no está en el listado.' using errcode = 'P0002';
 end if;
 perform 1 from private.catalog_places where id = target_place_id for key share;
 if not found then
  raise exception 'El lugar seleccionado ya no existe.' using errcode = 'P0002';
 end if;

 insert into private.catalog_search_links(query_key, place_id) values (search_key, target_place_id);
end;
$$;
revoke all on function private.manage_missing_place(text, text, uuid) from public, anon;
grant execute on function private.manage_missing_place(text, text, uuid) to authenticated;

create function public.manage_missing_place(action text, search_key text, target_place_id uuid default null) returns void
language sql security invoker set search_path = '' as $$
 select private.manage_missing_place(action, search_key, target_place_id)
$$;
revoke all on function public.manage_missing_place(text, text, uuid) from public, anon;
grant execute on function public.manage_missing_place(text, text, uuid) to authenticated;

create or replace function private.catalog_search(search_query text, center_lat double precision, center_lng double precision) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
 q text := private.catalog_normalize(search_query);
 lat double precision := center_lat;
 lng double precision := center_lng;
 linked_place_id uuid;
 result jsonb;
begin
 if auth.uid() is null then raise exception 'Inicia sesion'; end if;
 if length(q) not between 3 and 120 then return '[]'::jsonb; end if;
 select place_id into linked_place_id from private.catalog_search_links where query_key = q;
 if q in ('pizzeria','pizzerias','pizzas','pizza') then q := 'pizz'; end if;
 if lat is null or lng is null or not(lat between 8.3 and 12.6 and lng between -73.5 and -70.5) then
  lat := 11.087; lng := -71.603;
 end if;
 select coalesce(jsonb_agg(row_to_json(p)), '[]'::jsonb) into result from (
  select c.id, c.name, c.latitude, c.longitude, c.address, c.municipality, c.reference,
   (c.id is not distinct from linked_place_id) as matched_association
  from private.catalog_places c
  where c.active and c.latitude between 8.3 and 12.6 and c.longitude between -73.5 and -70.5
   and (c.id = linked_place_id or c.search_text like '%' || q || '%' or c.name_key operator(extensions.%) q)
  order by matched_association desc, case when c.search_text like '%' || q || '%' then 0 else 1 end,
   power(c.latitude-lat,2)+power((c.longitude-lng)*cos(radians(lat)),2),
   extensions.similarity(c.name_key,q) desc,c.id limit 24
 ) p;
 return result;
end;
$$;
