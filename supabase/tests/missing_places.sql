begin;
do $test$
declare admin_id uuid:=gen_random_uuid(); p1 uuid:=gen_random_uuid();p2 uuid:=gen_random_uuid();
 tag text:=replace(gen_random_uuid()::text,'-','');q text;result jsonb;rejected boolean;
begin
 insert into auth.users(id) values(admin_id),(p1),(p2);
 update public.profiles set role='admin' where id=admin_id;
 q:='Bodega Águila '||tag;
 perform set_config('request.jwt.claim.sub',p1::text,true);
 perform public.missing_places('record',q);
 perform public.missing_places('record',upper(q));
 assert (select sum(hits)=1 from private.missing_place_searches where user_id=p1),'Retry is not counted';
 update private.missing_place_searches set last_seen=now()-interval '2 minutes' where user_id=p1;
 perform public.missing_places('record',upper(q));
 perform set_config('request.jwt.claim.sub',p2::text,true);
 perform public.missing_places('record',replace(q,'Á','A'));
 rejected:=false;begin perform public.missing_places('list');exception when others then rejected:=true;end;
 assert rejected,'Passengers cannot read ranking';
 perform set_config('request.jwt.claim.sub',admin_id::text,true);
 select x into result from jsonb_array_elements(public.missing_places('list')) x where x->>'query_key'=private.catalog_normalize(q);
 assert (result->>'searches')::int=3 and (result->>'users')::int=2,'Accents grouped, users counted separately';
 insert into private.catalog_places(source,external_id,name,latitude,longitude,aliases,active)
 values('qa_missing',tag,'Otro nombre '||tag,11.087,-71.603,array[q],false);
 assert not exists(select 1 from jsonb_array_elements(public.missing_places('list')) x where x->>'query_key'=private.catalog_normalize(q)),'Registered alias disappears, including inactive places';
 assert not has_table_privilege('authenticated','private.missing_place_searches','SELECT'),'Raw search data is private';
 assert not has_function_privilege('anon','public.missing_places(text,text)','EXECUTE'),'Anonymous RPC denied';
 perform set_config('request.jwt.claim.sub','',true);
 rejected:=false;begin perform public.missing_places('record',q);exception when others then rejected:=true;end;
 assert rejected,'Session required';
end;$test$;

do $test$
declare
 admin_id uuid := gen_random_uuid();
 passenger_id uuid := gen_random_uuid();
 other_passenger_id uuid := gen_random_uuid();
 tag text := replace(gen_random_uuid()::text, '-', '');
 label text := 'Álias de destino que es más largo que los nombres alternativos del catálogo ' || tag;
 search_key text := private.catalog_normalize(label);
 unrelated_key text := 'otro destino ' || tag;
 registered_place_id uuid;
 another_place_id uuid;
 result jsonb;
begin
 insert into auth.users(id) values (admin_id), (passenger_id), (other_passenger_id);
 update public.profiles set role = 'admin' where id = admin_id;
 insert into private.catalog_places(source, external_id, name, latitude, longitude, active)
 values ('qa_missing', tag, 'Punto conocido ' || tag, 11.087, -71.603, false)
 returning id into registered_place_id;
 insert into private.catalog_places(source, external_id, name, latitude, longitude)
 values ('qa_missing', tag || 'b', 'Otro punto ' || tag, 11.09, -71.60)
 returning id into another_place_id;

 perform set_config('request.jwt.claim.sub', passenger_id::text, true);
 perform public.missing_places('record', label);
 perform set_config('request.jwt.claim.sub', other_passenger_id::text, true);
 perform public.missing_places('record', upper(label));
 insert into private.missing_place_searches(query_key, user_id, label, last_seen)
 values (unrelated_key, passenger_id, unrelated_key, now() - interval '2 minutes');

 begin
  perform public.manage_missing_place('delete', search_key);
  raise exception 'Passenger was able to delete a search';
 exception when insufficient_privilege then null; end;
 begin
  perform public.manage_missing_place('associate', search_key, registered_place_id);
  raise exception 'Passenger was able to associate a place';
 exception when insufficient_privilege then null; end;
 assert not has_function_privilege('anon', 'public.manage_missing_place(text,text,uuid)', 'EXECUTE'), 'Anonymous mutations denied';
 assert not has_table_privilege('authenticated', 'private.catalog_search_links', 'INSERT'), 'Links cannot be written directly';

 perform set_config('request.jwt.claim.sub', admin_id::text, true);
 perform public.manage_missing_place('delete', search_key);
 perform public.manage_missing_place('delete', search_key);
 assert not exists(select 1 from private.missing_place_searches s where s.query_key = search_key), 'Delete removes all variants and users';
 assert exists(select 1 from private.missing_place_searches s where s.query_key = unrelated_key), 'Delete preserves other searches';

 perform set_config('request.jwt.claim.sub', passenger_id::text, true);
 perform public.missing_places('record', label);
 assert exists(select 1 from private.missing_place_searches s where s.query_key = search_key and hits = 1), 'A future search starts a fresh count';
 perform set_config('request.jwt.claim.sub', admin_id::text, true);
 begin
  perform public.manage_missing_place('associate', search_key, gen_random_uuid());
  raise exception 'Missing target was accepted';
 exception when no_data_found then null; end;
 assert not exists(select 1 from private.catalog_search_links l where l.query_key = search_key), 'Invalid target creates no link';
 perform public.manage_missing_place('associate', search_key, registered_place_id);
 perform public.manage_missing_place('associate', search_key, registered_place_id);
 begin
  perform public.manage_missing_place('associate', search_key, another_place_id);
  raise exception 'Existing association was overwritten';
 exception when unique_violation then null; end;
 assert not exists(select 1 from jsonb_array_elements(public.missing_places('list')) x where x->>'query_key' = search_key), 'Associated search leaves the ranking';
 assert not exists(select 1 from jsonb_array_elements(public.catalog_search(label)) x where (x->>'id')::uuid = registered_place_id), 'Inactive linked place stays hidden';

 update private.catalog_places set active = true, aliases = array['Otro alias'] where id = registered_place_id;
 perform set_config('request.jwt.claim.sub', passenger_id::text, true);
 result := public.catalog_search(upper(label))->0;
 assert ((result->>'id')::uuid = registered_place_id and (result->>'matched_association')::boolean) is true, 'The linked place is the first exact match';
 assert (result->>'latitude')::double precision = 11.087, 'The link uses the existing coordinates';
 perform public.missing_places('record', label);
 assert (select sum(hits) = 1 from private.missing_place_searches s where s.query_key = search_key), 'Associated lookups are not recorded again';
end;
$test$;
rollback;
