// Approximate lon/lat outline of Saudi Arabia. Enough detail to read as the
// Kingdom as a particle map; swap in full GeoJSON if the shape must be exact.
export const SAUDI_OUTLINE: [number, number][] = [
  [34.95, 29.37],
  [35.55, 29.75],
  [36.6, 29.9],
  [37.4, 30.4],
  [38.2, 31.4],
  [39.2, 32.15],
  [41.0, 31.4],
  [43.2, 30.1],
  [45.2, 29.2],
  [46.4, 29.1],
  [47.0, 28.9],
  [47.7, 28.6],
  [48.5, 28.5],
  [49.3, 27.6],
  [50.1, 26.6],
  [50.6, 25.9],
  [50.85, 25.5],
  [50.75, 24.75],
  [51.15, 24.65],
  [51.6, 24.75],
  [51.6, 24.1],
  [52.6, 22.9],
  [55.1, 22.7],
  [55.7, 22.0],
  [55.5, 20.0],
  [52.0, 19.0],
  [49.0, 18.6],
  [47.5, 17.4],
  [45.5, 17.4],
  [44.5, 17.5],
  [43.5, 17.4],
  [43.2, 16.7],
  [42.75, 16.4],
  [42.0, 16.7],
  [41.2, 17.9],
  [40.0, 20.0],
  [39.1, 21.5],
  [38.5, 23.0],
  [37.2, 24.5],
  [36.5, 25.8],
  [35.8, 27.0],
  [35.0, 28.0],
  [34.6, 29.3],
];

// Map projection constants. Keep them here so the globe, the hero map and the
// particle playground all place the Kingdom at the same size.
export const MAP_CENTER = { lon: 45, lat: 24 };
export const UNITS_PER_DEGREE = 0.26;
const COS_LAT = Math.cos((MAP_CENTER.lat * Math.PI) / 180);

export const SAUDI_CITIES = [
  { key: "riyadh", lon: 46.72, lat: 24.63 },
  { key: "jeddah", lon: 39.17, lat: 21.49 },
  { key: "dammam", lon: 50.1, lat: 26.43 },
  { key: "tabuk", lon: 35.0, lat: 28.39 },
] as const;

// Lon/lat -> world units on the map plane (x right, y up, z out of the page).
export function toMap(lon: number, lat: number, z = 0): [number, number, number] {
  return [
    (lon - MAP_CENTER.lon) * COS_LAT * UNITS_PER_DEGREE,
    (lat - MAP_CENTER.lat) * UNITS_PER_DEGREE,
    z,
  ];
}

// Ray casting, with the outline treated as closed
function inside(lon: number, lat: number) {
  let hit = false;
  for (let i = 0, j = SAUDI_OUTLINE.length - 1; i < SAUDI_OUTLINE.length; j = i++) {
    const [xi, yi] = SAUDI_OUTLINE[i];
    const [xj, yj] = SAUDI_OUTLINE[j];
    if (
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    ) {
      hit = !hit;
    }
  }
  return hit;
}

// Seeded random so the layout is identical on every render and resize
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fill the Kingdom with points. Rejection sampling keeps them evenly spread;
// the low z noise gives the surface a faceted, extruded look.
export function saudiMapPositions(count: number, seed = 11) {
  const rand = mulberry32(seed);
  const positions = new Float32Array(count * 3);

  let minLon = 180;
  let maxLon = -180;
  let minLat = 90;
  let maxLat = -90;
  for (const [lon, lat] of SAUDI_OUTLINE) {
    minLon = Math.min(minLon, lon);
    maxLon = Math.max(maxLon, lon);
    minLat = Math.min(minLat, lat);
    maxLat = Math.max(maxLat, lat);
  }

  let i = 0;
  let guard = 0;
  while (i < count && guard < count * 60) {
    guard++;
    const lon = minLon + rand() * (maxLon - minLon);
    const lat = minLat + rand() * (maxLat - minLat);
    if (!inside(lon, lat)) continue;

    const [x, y] = toMap(lon, lat);
    const lift = 0.04 + (Math.sin(x * 2.1 + y * 1.7) * 0.5 + 0.5) * 0.26;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = lift + rand() * 0.05;
    i++;
  }

  // A pathological seed could run out of samples; fall back to the last point
  for (; i < count; i++) {
    positions[i * 3] = positions[(i - 1) * 3];
    positions[i * 3 + 1] = positions[(i - 1) * 3 + 1];
    positions[i * 3 + 2] = positions[(i - 1) * 3 + 2];
  }

  return positions;
}

export function saudiOutlinePoints(scale = 1) {
  return SAUDI_OUTLINE.map(([lon, lat]) => toMap(lon, lat, 0.32 * scale));
}
