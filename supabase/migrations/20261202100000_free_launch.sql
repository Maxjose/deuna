-- Modo de cobro «Lanzamiento gratis»: los conductores aprobados trabajan sin plan ni comisión.
-- Los pasajeros pagan directo al conductor (efectivo o pago móvil a sus cuentas), igual que en suscripción.
alter table public.service_settings drop constraint service_settings_billing_mode_check;
alter table public.service_settings add constraint service_settings_billing_mode_check check (billing_mode in ('commission', 'subscription', 'free'));
alter table public.trips drop constraint trips_billing_mode_check;
alter table public.trips add constraint trips_billing_mode_check check (billing_mode in ('commission', 'subscription', 'free'));
alter table public.service_settings add column free_until date;

do $$declare definition text; patched text;begin
 select pg_get_functiondef('private.insert_quoted_trip(jsonb)'::regprocedure) into definition;
 patched := replace(definition, 'if s.billing_mode = ''subscription'' and method not in (''cash'', ''pago_movil'', ''test'') then',
  'if s.billing_mode <> ''commission'' and method not in (''cash'', ''pago_movil'', ''test'') then');
 if patched = definition then raise exception 'Missing insert method check'; end if;
 execute patched;
 select pg_get_functiondef('private.credit_driver_trip()'::regprocedure) into definition;
 patched := replace(definition, 'or new.billing_mode = ''subscription'' then return new; end if;', 'or new.billing_mode <> ''commission'' then return new; end if;');
 if patched = definition then raise exception 'Missing credit check'; end if;
 execute patched;
 select pg_get_functiondef('private.trip_person(uuid)'::regprocedure) into definition;
 patched := replace(definition, 't.billing_mode=''subscription'' and t.payment_method=''pago_movil''', 't.billing_mode<>''commission'' and t.payment_method=''pago_movil''');
 if patched = definition then raise exception 'Missing trip_person payout'; end if;
 execute patched;
 select pg_get_functiondef('private.plan_state(uuid)'::regprocedure) into definition;
 patched := replace(definition, '''mode'', s.billing_mode,', '''mode'', s.billing_mode, ''free_until'', s.free_until,');
 if patched = definition then raise exception 'Missing plan_state mode'; end if;
 execute patched;
 select pg_get_functiondef('private.admin_subscription_settings(jsonb)'::regprocedure) into definition;
 patched := replace(definition, 'billing_mode = coalesce(payload->>''billing_mode'', billing_mode),',
  'billing_mode = coalesce(payload->>''billing_mode'', billing_mode),' || chr(10) ||
  '  free_until = case when payload ? ''free_until'' then nullif(payload->>''free_until'', '''')::date else free_until end,');
 if patched = definition then raise exception 'Missing admin settings'; end if;
 execute patched;
end $$;
