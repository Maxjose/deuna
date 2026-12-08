import type { MapPoint } from "./destination";
export type Place = { label: string; point: MapPoint | null; matchedAssociation?: boolean };
export function placeDistanceMeters(point:MapPoint,center:MapPoint){return Math.hypot((point.lat-center.lat)*111320,(point.lng-center.lng)*111320*Math.cos(center.lat*Math.PI/180));}
export function nearbyReferencePlaces(catalog:Place[],external:Place[],point:MapPoint){
 const nearby=(place:Place)=>!!place.point&&placeDistanceMeters(place.point,point)<=3000;
 return mergeSearchPlaces(catalog.filter(nearby),external.filter(nearby),point).slice(0,5);
}
function normalizePlaceName(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function placeNameRank(label: string, normalizedQuery: string) {
  if (!normalizedQuery) return 0;
  const name = normalizePlaceName(label.split(",")[0]);
  if (name === normalizedQuery) return 0;
  if (name.startsWith(normalizedQuery)) return 1;
  if (name.includes(normalizedQuery)) return 2;
  return 3;
}

export function hasExactPlaceName(places: Place[], query: string) {
  const normalized = normalizePlaceName(query);
  return !!normalized && places.some(place => place.matchedAssociation || placeNameRank(place.label, normalized) === 0);
}

function sortSearchPlaces(places: Place[], center: MapPoint | null, query: string) {
  const normalized = normalizePlaceName(query);
  const focus = center && validPoint(center) ? center : null;
  const associationRank = (place: Place) => normalized && place.matchedAssociation ? -1 : 0;
  return places.sort((a, b) => associationRank(a) - associationRank(b)
    || placeNameRank(a.label, normalized) - placeNameRank(b.label, normalized)
    || (focus ? placeDistanceMeters(a.point!, focus) - placeDistanceMeters(b.point!, focus) : 0));
}

export function mergeSearchPlaces(catalog: Place[], external: Place[], center: MapPoint | null = null, query = "") {
  const merged:Place[]=[];
  const key=(label:string)=>label.split(',')[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  for(const place of [...catalog,...external]){
    if(!place.point||!validPoint(place.point))continue;
    if(merged.some(existing=>existing.point&&key(existing.label)===key(place.label)&&
      Math.hypot((existing.point.lat-place.point!.lat)*111320,(existing.point.lng-place.point!.lng)*111320*Math.cos(place.point!.lat*Math.PI/180))<100))continue;
    merged.push(place);
  }
  return sortSearchPlaces(merged, center, query).slice(0, 8);
}
export function validPoint(p: MapPoint) {
  return (
    Number.isFinite(p.lat) &&
    Number.isFinite(p.lng) &&
    Math.abs(p.lat) <= 90 &&
    Math.abs(p.lng) <= 180
  );
}
export function parseStoredPlace(label: string): Place {
  const match = label.match(
    /^(.*?) · \((-?\d+(?:\.\d+)?), (-?\d+(?:\.\d+)?)\)$/,
  );
  if (!match) return { label, point: null };
  const point = { lat: Number(match[2]), lng: Number(match[3]) };
  return { label: match[1], point: validPoint(point) ? point : null };
}
export function decodeRoute(body: unknown): [number, number][] {
  const data = body as {
    code?: string;
    routes?: { geometry?: { coordinates?: unknown[] } }[];
  };
  const coordinates = data?.routes?.[0]?.geometry?.coordinates;
  if (
    data?.code !== "Ok" ||
    !Array.isArray(coordinates) ||
    coordinates.length < 2 ||
    coordinates.length > 30000
  )
    throw Error("No se encontró una ruta por carretera.");
  return coordinates.map((c) => {
    if (!Array.isArray(c) || c.length < 2 || typeof c[0]!=='number' || typeof c[1]!=='number') throw Error("Ruta inválida");
    const point = { lat: Number(c[1]), lng: Number(c[0]) };
    if (!validPoint(point)) throw Error("Ruta inválida");
    return [point.lat, point.lng];
  });
}
export function decodePlaces(body: unknown): Place[] {
  const features = (body as { features?: unknown[] })?.features;
  if (!Array.isArray(features)) return [];
  return features.slice(0, 6).flatMap((f) => {
    if(!f||typeof f!=='object')return [];
    const value = f as {
      geometry?: { coordinates?: number[] };
      properties?: Record<string, unknown>;
    };
    const c = value.geometry?.coordinates,
      p = value.properties;
    if (!c || !p || typeof c[0]!=='number' || typeof c[1]!=='number') return [];
    const point = { lat: c[1], lng: c[0] };
    if (!validPoint(point)) return [];
    const text = (key: string) => typeof p[key] === "string" ? p[key] : "";
    const label = [
      text("name"),
      [text("street"), text("housenumber")].filter(Boolean).join(" "),
      text("city") || text("town") || text("village"),
      text("state"),
    ]
      .filter((v, i, a) => v && a.indexOf(v) === i)
      .join(", ")
      .slice(0, 110);
    return label ? [{ label, point }] : [];
  });
}

// Search envelope for Zulia; this is not a trip coverage geofence.
const bounds = { west: -73.5, south: 8.3, east: -70.5, north: 12.6 };
const fallback = { lat: 11.087, lng: -71.603 };
function inRegion(p: MapPoint) {
  return validPoint(p) && p.lng >= bounds.west && p.lng <= bounds.east && p.lat >= bounds.south && p.lat <= bounds.north;
}
export function searchCenter(point: MapPoint | null) { return point && inRegion(point) ? point : fallback; }
export function placeSearchUrl(base: string, query: string, point: MapPoint | null,radiusKm?:number) {
  const center = searchCenter(point), url = new URL(base);
  url.searchParams.set('q', query);
  url.searchParams.set('lat', String(center.lat));
  url.searchParams.set('lon', String(center.lng));
  const latRange=radiusKm?radiusKm/111.32:null,lngRange=latRange?latRange/Math.cos(center.lat*Math.PI/180):null;
  url.searchParams.set('bbox',latRange&&lngRange?`${Math.max(bounds.west,center.lng-lngRange)},${Math.max(bounds.south,center.lat-latRange)},${Math.min(bounds.east,center.lng+lngRange)},${Math.min(bounds.north,center.lat+latRange)}`:`${bounds.west},${bounds.south},${bounds.east},${bounds.north}`);
  url.searchParams.set('countrycode', 'VE');
  url.searchParams.set('location_bias_scale', '0.1');
  url.searchParams.set('zoom', '12');
  url.searchParams.set('limit', '12');
  return url;
}
export function localPlaces(body: unknown, point: MapPoint | null, query = "") {
  const features = (body as { features?: unknown[] })?.features;
  if (!Array.isArray(features)) return [];
  const center = searchCenter(point);
  const places = features.flatMap(feature => {
    const props = (feature as { properties?: { countrycode?: unknown; state?: unknown } } | null)?.properties;
    if (typeof props?.countrycode !== 'string' || props.countrycode.toUpperCase() !== 'VE') return [];
    if (typeof props.state === 'string' && !props.state.toLowerCase().includes('zulia')) return [];
    return decodePlaces({ features: [feature] }).filter(place => place.point && inRegion(place.point));
  });
  return sortSearchPlaces(places, center, query).slice(0, 6);
}

export function selectedPointLabel(body:unknown,point:MapPoint){
 const nearest=decodePlaces(body).find(place=>place.point&&Math.hypot((place.point.lat-point.lat)*111320,(place.point.lng-point.lng)*111320*Math.cos(point.lat*Math.PI/180))<=750);
 return nearest?`Cerca de ${nearest.label}`.slice(0,110):'';
}

const pickupCatalogRadius = 60;
export const pickupReferenceRadius = 3000;
const localityRadiusKm = 8;
const localityLayers = ["locality", "district", "city"];

export function pickupCoordinatesLabel(point: MapPoint) {
  return `GPS: ${point.lat.toFixed(5)}°, ${point.lng.toFixed(5)}°`;
}

export function pickupDisplayLabel(stored: string) {
  const { label, point } = parseStoredPlace(stored);
  if (label.trim().toLowerCase() !== "mi ubicación actual") return label;
  return point ? pickupCoordinatesLabel(point) : "Punto de encuentro sin dirección";
}

function nearbyLocalityLabel(body: unknown, point: MapPoint) {
  const features = (body as { features?: unknown[] })?.features;
  if (!Array.isArray(features)) return "";
  const localities: Place[] = [], landmarks: Place[] = [];
  for (const feature of features.slice(0, 5)) {
    if (!feature || typeof feature !== "object" || !("properties" in feature)) continue;
    const props = feature.properties as Record<string, unknown> | undefined;
    if (typeof props?.name !== "string" || !props.name.trim()) continue;
    if (typeof props.countrycode === "string" && props.countrycode.toUpperCase() !== "VE") continue;
    if (typeof props.state === "string" && !normalizePlaceName(props.state).includes("zulia")) continue;
    const type = typeof props.type === "string" ? props.type : "";
    const osmType = typeof props.osm_value === "string" ? props.osm_value : "";
    if (["country", "state", "county"].includes(type)) continue;
    const [place] = decodePlaces({ features: [{ ...feature, properties: { name: props.name, state: props.state } }] });
    if (!place?.point || placeDistanceMeters(place.point, point) > localityRadiusKm * 1000) continue;
    const isLocality = localityLayers.includes(type) ||
      (props.osm_key === "place" && ["suburb", "neighbourhood", "hamlet", "village", "town", "city", "locality"].includes(osmType));
    (isLocality ? localities : landmarks).push(place);
  }
  const [closest] = sortSearchPlaces(localities.length ? localities : landmarks, point, "");
  return closest ? `Cerca de ${closest.label}`.slice(0, 110) : "";
}

export async function reversePointLabel(
  point: MapPoint,
  base: string,
  signal: AbortSignal,
  mode: "address" | "locality" = "address",
) {
  const url = new URL(base);
  url.pathname = url.pathname.replace(/(?:\/api|\/reverse)?\/$|(?:\/api|\/reverse)$/, "") + "/reverse";
  url.searchParams.delete("q");
  const approximate = mode === "locality";
  for (const [key, value] of Object.entries({
    lat: point.lat, lon: point.lng, radius: approximate ? localityRadiusKm : 0.75, limit: approximate ? 5 : 1,
  })) {
    url.searchParams.set(key, String(value));
  }
  if (approximate) {
    url.searchParams.delete("layer");
    for (const layer of localityLayers) url.searchParams.append("layer", layer);
  }
  const response = await fetch(url, { signal });
  if (!response.ok) throw Error("No se pudo consultar la dirección.");
  const body = await response.json();
  return approximate ? nearbyLocalityLabel(body, point) : selectedPointLabel(body, point);
}

export async function resolveGpsPickup(
  point: MapPoint,
  nearbyCatalog: (signal: AbortSignal) => Promise<Place[]>,
  geocodingUrl: string,
  signal: AbortSignal,
): Promise<Place> {
  const catalog = await nearbyCatalog(AbortSignal.any([signal, AbortSignal.timeout(1000)])).catch(() => []);
  signal.throwIfAborted();
  const closest = mergeSearchPlaces(catalog, [], point)[0];
  if (closest?.point && placeDistanceMeters(closest.point, point) <= pickupCatalogRadius) {
    return { label: `Cerca de ${closest.label}`.slice(0, 110), point };
  }
  const address = await reversePointLabel(point, geocodingUrl, AbortSignal.any([signal, AbortSignal.timeout(4000)])).catch(() => "");
  signal.throwIfAborted();
  if (address) return { label: address, point };
  const locality = await reversePointLabel(point, geocodingUrl, AbortSignal.any([signal, AbortSignal.timeout(3000)]), "locality").catch(() => "");
  signal.throwIfAborted();
  const landmark = closest?.point && placeDistanceMeters(closest.point, point) <= pickupReferenceRadius
    ? `Cerca de ${closest.label}`.slice(0, 110)
    : "";
  return { label: locality || landmark || pickupCoordinatesLabel(point), point };
}
