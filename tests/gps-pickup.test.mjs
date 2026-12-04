import test from 'node:test';
import assert from 'node:assert/strict';
import { destinationLabel } from '../src/lib/destination.ts';
import { parseStoredPlace, pickupDisplayLabel, resolveGpsPickup } from '../src/lib/journey.ts';

const gps = { lat: 11.080001, lng: -71.600002 };
const provider = 'https://geo.example.test/photon/api/?q=previa&client=demo';
const activeSignal = () => new AbortController().signal;

test('GPS: usa el lugar más cercano del catálogo sin mover el punto ni consultar al proveedor', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch');
  const pickup = await resolveGpsPickup(gps, async () => [
    { label: 'Lugar lejano', point: { lat: 11.09, lng: -71.6 } },
    { label: 'Entrada del mercado', point: { lat: 11.0801, lng: -71.6 } },
  ], provider, activeSignal());

  assert.deepEqual(pickup, { label: 'Cerca de Entrada del mercado', point: gps });
  assert.equal(fetch.mock.callCount(), 0);
});

test('GPS: guarda la referencia del proveedor configurado y conserva el punto original al cotizar', async (t) => {
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url.pathname, '/photon/reverse');
    assert.equal(url.searchParams.get('lat'), String(gps.lat));
    assert.equal(url.searchParams.get('lon'), String(gps.lng));
    assert.equal(url.searchParams.get('client'), 'demo');
    assert.equal(url.searchParams.has('q'), false);
    return Response.json({ features: [
      { geometry: { coordinates: [-71.6001, 11.0802] }, properties: { street: 'Calle 3', housenumber: '42', city: 'Mara' } },
    ] });
  });
  const pickup = await resolveGpsPickup(gps, async () => [], provider, activeSignal());
  assert.deepEqual(pickup, { label: 'Cerca de Calle 3 42, Mara', point: gps });
  const stored = destinationLabel(pickup.label, pickup.point);
  assert.equal(pickupDisplayLabel(stored), 'Cerca de Calle 3 42, Mara');
  assert.deepEqual(parseStoredPlace(stored).point, { lat: 11.08, lng: -71.6 });
});

test('GPS: una referencia ausente o un proveedor caído produce coordenadas legibles', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch', async () => Response.json({ features: [] }));
  const unavailableCatalog = async () => { throw Error('Catálogo no disponible'); };
  const expected = { label: 'GPS: 11.08000°, -71.60000°', point: gps };
  assert.deepEqual(await resolveGpsPickup(gps, unavailableCatalog, provider, activeSignal()), expected);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  assert.deepEqual(await resolveGpsPickup(gps, unavailableCatalog, provider, activeSignal()), expected);
});

test('GPS: cancelar la selección descarta un resultado pendiente', async (t) => {
  const fetch = t.mock.method(globalThis, 'fetch');
  const controller = new AbortController();
  const pending = resolveGpsPickup(gps, async () => {
    controller.abort();
    return [{ label: 'Referencia que ya no aplica', point: gps }];
  }, provider, controller.signal);
  await assert.rejects(pending, { name: 'AbortError' });
  assert.equal(fetch.mock.callCount(), 0);
});

test('conductor: los viajes antiguos muestran coordenadas y conservan las referencias manuales', () => {
  assert.equal(pickupDisplayLabel('Mi ubicación actual · (11.08000, -71.60000)'), 'GPS: 11.08000°, -71.60000°');
  assert.equal(pickupDisplayLabel('Mi ubicación actual'), 'Punto de encuentro sin dirección');
  assert.equal(pickupDisplayLabel('Entrada principal · (11.08000, -71.60000)'), 'Entrada principal');
});

test('GPS: si no hay dirección a 750 m, muestra la localidad del mapa más cercana sin mover el punto', async (t) => {
  const feature = (name, lat, properties = {}) => ({
    properties: { name, state: 'Zulia', countrycode: 'VE', ...properties },
    geometry: { coordinates: [gps.lng, lat] },
  });
  const fetch = t.mock.method(globalThis, 'fetch', async url => {
    const radius = Number(url.searchParams.get('radius'));
    if (radius === 0.75) return Response.json({ features: [feature('Fuera del radio preciso', 11.09)] });
    assert.equal(radius, 8);
    assert.equal(url.searchParams.get('limit'), '5');
    assert.deepEqual(url.searchParams.getAll('layer'), ['locality', 'district', 'city']);
    return Response.json({ features: [
      feature('Sitio muy lejano', 11.22, { type: 'locality' }),
      feature('Santa Cruz de Mara', 11.12, { osm_key: 'place', osm_value: 'town' }),
      feature('Comercio cercano', 11.088, { type: 'house' }),
      feature('Nueva Lucha', 11.10, { osm_key: 'place', osm_value: 'hamlet' }),
    ] });
  });
  const pickup = await resolveGpsPickup(gps, async () => [], provider, activeSignal());
  assert.deepEqual(pickup, { label: 'Cerca de Nueva Lucha, Zulia', point: gps });
  assert.equal(fetch.mock.callCount(), 2);
});

test('GPS: sin localidad del mapa usa una referencia del catálogo dentro de 3 km', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => Response.json({ features: [] }));
  const pickup = await resolveGpsPickup(gps, async () => [
    { label: 'Cruce a Tamare', point: { lat: 11.10, lng: gps.lng } },
  ], provider, activeSignal());
  assert.deepEqual(pickup, { label: 'Cerca de Cruce a Tamare', point: gps });
});
