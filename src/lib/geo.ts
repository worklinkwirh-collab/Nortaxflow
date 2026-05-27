// Lightweight city/airport → lat/lng table + projection helpers used by
// SaferTrips flight & shipment tracking maps. Pure data, no deps.

export type LatLng = { lat: number; lon: number };

// IATA codes + common city aliases. Keys are uppercased on lookup.
export const PLACES: Record<string, LatLng & { label: string }> = {
  JFK: { lat: 40.6413, lon: -73.7781, label: "New York JFK" },
  LAX: { lat: 33.9416, lon: -118.4085, label: "Los Angeles LAX" },
  MIA: { lat: 25.7959, lon: -80.2870, label: "Miami MIA" },
  ORD: { lat: 41.9742, lon: -87.9073, label: "Chicago ORD" },
  ATL: { lat: 33.6407, lon: -84.4277, label: "Atlanta ATL" },
  DFW: { lat: 32.8998, lon: -97.0403, label: "Dallas DFW" },
  SEA: { lat: 47.4502, lon: -122.3088, label: "Seattle SEA" },
  SFO: { lat: 37.6213, lon: -122.3790, label: "San Francisco SFO" },
  BOS: { lat: 42.3656, lon: -71.0096, label: "Boston BOS" },
  YYZ: { lat: 43.6777, lon: -79.6248, label: "Toronto YYZ" },
  YVR: { lat: 49.1939, lon: -123.1844, label: "Vancouver YVR" },
  MEX: { lat: 19.4361, lon: -99.0719, label: "Mexico City MEX" },
  GRU: { lat: -23.4356, lon: -46.4731, label: "São Paulo GRU" },
  EZE: { lat: -34.8222, lon: -58.5358, label: "Buenos Aires EZE" },
  LIM: { lat: -12.0219, lon: -77.1143, label: "Lima LIM" },
  BOG: { lat: 4.7016, lon: -74.1469, label: "Bogotá BOG" },
  LHR: { lat: 51.4700, lon: -0.4543, label: "London LHR" },
  CDG: { lat: 49.0097, lon: 2.5479, label: "Paris CDG" },
  AMS: { lat: 52.3105, lon: 4.7683, label: "Amsterdam AMS" },
  FRA: { lat: 50.0379, lon: 8.5622, label: "Frankfurt FRA" },
  MAD: { lat: 40.4983, lon: -3.5676, label: "Madrid MAD" },
  BCN: { lat: 41.2974, lon: 2.0833, label: "Barcelona BCN" },
  FCO: { lat: 41.8003, lon: 12.2389, label: "Rome FCO" },
  ZRH: { lat: 47.4647, lon: 8.5492, label: "Zurich ZRH" },
  IST: { lat: 41.2753, lon: 28.7519, label: "Istanbul IST" },
  DXB: { lat: 25.2532, lon: 55.3657, label: "Dubai DXB" },
  DOH: { lat: 25.2731, lon: 51.6080, label: "Doha DOH" },
  LOS: { lat: 6.5774, lon: 3.3211, label: "Lagos LOS" },
  ABV: { lat: 9.0068, lon: 7.2631, label: "Abuja ABV" },
  JNB: { lat: -26.1392, lon: 28.2460, label: "Johannesburg JNB" },
  CPT: { lat: -33.9648, lon: 18.6017, label: "Cape Town CPT" },
  CAI: { lat: 30.1219, lon: 31.4056, label: "Cairo CAI" },
  NBO: { lat: -1.3192, lon: 36.9278, label: "Nairobi NBO" },
  ACC: { lat: 5.6052, lon: -0.1668, label: "Accra ACC" },
  CMN: { lat: 33.3675, lon: -7.5898, label: "Casablanca CMN" },
  DEL: { lat: 28.5562, lon: 77.1000, label: "Delhi DEL" },
  BOM: { lat: 19.0896, lon: 72.8656, label: "Mumbai BOM" },
  SIN: { lat: 1.3644, lon: 103.9915, label: "Singapore SIN" },
  HKG: { lat: 22.3080, lon: 113.9185, label: "Hong Kong HKG" },
  PEK: { lat: 40.0801, lon: 116.5846, label: "Beijing PEK" },
  PVG: { lat: 31.1443, lon: 121.8083, label: "Shanghai PVG" },
  NRT: { lat: 35.7720, lon: 140.3929, label: "Tokyo NRT" },
  ICN: { lat: 37.4602, lon: 126.4407, label: "Seoul ICN" },
  BKK: { lat: 13.6900, lon: 100.7501, label: "Bangkok BKK" },
  KUL: { lat: 2.7456, lon: 101.7099, label: "Kuala Lumpur KUL" },
  SYD: { lat: -33.9399, lon: 151.1753, label: "Sydney SYD" },
  MEL: { lat: -37.6690, lon: 144.8410, label: "Melbourne MEL" },
  AKL: { lat: -37.0082, lon: 174.7850, label: "Auckland AKL" },
};

const ALIASES: Record<string, string> = {
  "NEW YORK": "JFK", "NYC": "JFK",
  "LOS ANGELES": "LAX", "LA": "LAX",
  "MIAMI": "MIA", "CHICAGO": "ORD", "ATLANTA": "ATL", "DALLAS": "DFW",
  "SEATTLE": "SEA", "SAN FRANCISCO": "SFO", "BOSTON": "BOS",
  "TORONTO": "YYZ", "VANCOUVER": "YVR", "MEXICO CITY": "MEX",
  "SAO PAULO": "GRU", "SÃO PAULO": "GRU", "BUENOS AIRES": "EZE",
  "LIMA": "LIM", "BOGOTA": "BOG", "BOGOTÁ": "BOG",
  "LONDON": "LHR", "PARIS": "CDG", "AMSTERDAM": "AMS", "FRANKFURT": "FRA",
  "MADRID": "MAD", "BARCELONA": "BCN", "ROME": "FCO", "ZURICH": "ZRH",
  "ISTANBUL": "IST", "DUBAI": "DXB", "DOHA": "DOH",
  "LAGOS": "LOS", "ABUJA": "ABV", "JOHANNESBURG": "JNB", "CAPE TOWN": "CPT",
  "CAIRO": "CAI", "NAIROBI": "NBO", "ACCRA": "ACC", "CASABLANCA": "CMN",
  "DELHI": "DEL", "NEW DELHI": "DEL", "MUMBAI": "BOM",
  "SINGAPORE": "SIN", "HONG KONG": "HKG", "BEIJING": "PEK", "SHANGHAI": "PVG",
  "TOKYO": "NRT", "SEOUL": "ICN", "BANGKOK": "BKK", "KUALA LUMPUR": "KUL",
  "SYDNEY": "SYD", "MELBOURNE": "MEL", "AUCKLAND": "AKL",
};

export function resolvePlace(input: string): (LatLng & { label: string; code: string }) | null {
  if (!input) return null;
  const raw = input.trim().toUpperCase();
  // Try IATA first, then alias, then "City, Country" first segment.
  const direct = PLACES[raw];
  if (direct) return { ...direct, code: raw };
  const alias = ALIASES[raw];
  if (alias && PLACES[alias]) return { ...PLACES[alias], code: alias };
  const first = raw.split(/[,;-]/)[0].trim();
  if (first !== raw) {
    const a = ALIASES[first];
    if (a && PLACES[a]) return { ...PLACES[a], code: a };
    if (PLACES[first]) return { ...PLACES[first], code: first };
  }
  return null;
}

// Equirectangular projection: lon/lat → 0..1 viewport coords.
// Map width covers -180..180, height covers 85..-85 (clip poles).
export function project(p: LatLng, w: number, h: number) {
  const x = ((p.lon + 180) / 360) * w;
  const y = ((85 - p.lat) / 170) * h;
  return { x, y };
}

// Interpolate between two points (great-circle approximated linearly — good
// enough for visual purposes on a small SVG map).
export function lerp(a: LatLng, b: LatLng, t: number): LatLng {
  return { lat: a.lat + (b.lat - a.lat) * t, lon: a.lon + (b.lon - a.lon) * t };
}

export function bearing(a: LatLng, b: LatLng): number {
  // Returns degrees clockwise from north for rotating the ✈️ glyph.
  const φ1 = (a.lat * Math.PI) / 180;
  const φ2 = (b.lat * Math.PI) / 180;
  const Δλ = ((b.lon - a.lon) * Math.PI) / 180;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}
