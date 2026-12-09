// Approximate lon/lat outlines for the rest of the Gulf Cooperation Council.
// Like the Saudi outline these are hand-traced: enough to read as the peninsula
// once the points fill them, without shipping a full GeoJSON.
import { SAUDI_OUTLINE, toMap } from "./saudiGeo";

const KUWAIT: [number, number][] = [
  [46.5, 29.1],
  [47.0, 28.9],
  [47.7, 28.55],
  [48.45, 28.5],
  [48.4, 29.35],
  [48.0, 29.9],
  [47.4, 30.0],
  [46.9, 29.4],
];

// Bahrain is a handful of pixels at this scale, but keeping it in the union
// means the island still gets its own dots instead of vanishing.
const BAHRAIN: [number, number][] = [
  [50.42, 25.85],
  [50.62, 25.8],
  [50.65, 26.15],
  [50.6, 26.3],
  [50.45, 26.22],
  [50.4, 26.0],
];

const QATAR: [number, number][] = [
  [50.75, 24.75],
  [51.15, 24.6],
  [51.6, 24.75],
  [51.62, 25.9],
  [51.4, 26.15],
  [51.2, 25.9],
  [51.0, 25.45],
  [50.8, 25.1],
];

const UAE: [number, number][] = [
  [51.6, 24.1],
  [52.6, 22.9],
  [55.1, 22.7],
  [55.7, 22.0],
  [56.4, 24.4],
  [56.15, 25.15],
  [56.08, 25.95],
  [55.4, 25.6],
  [54.6, 24.6],
  [53.6, 24.15],
  [52.6, 24.0],
  [51.9, 24.2],
];

const OMAN: [number, number][] = [
  [52.0, 19.0],
  [55.5, 20.0],
  [55.7, 22.0],
  [56.4, 24.4],
  [56.8, 24.5],
  [57.5, 23.9],
  [58.5, 23.5],
  [59.2, 22.6],
  [59.8, 22.0],
  [59.8, 21.2],
  [58.6, 20.6],
  [57.8, 19.6],
  [57.0, 19.0],
  [55.6, 17.8],
  [54.0, 17.0],
  [52.6, 16.6],
];

// Musandam hangs off the top of the peninsula, detached from the rest of Oman
const MUSANDAM: [number, number][] = [
  [56.08, 25.95],
  [56.4, 26.1],
  [56.45, 26.38],
  [56.25, 26.4],
  [56.05, 26.2],
];

const POLYGONS = [
  SAUDI_OUTLINE,
  KUWAIT,
  BAHRAIN,
  QATAR,
  UAE,
  OMAN,
  MUSANDAM,
];

function insidePolygon(poly: [number, number][], lon: number, lat: number) {
  let hit = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    ) {
      hit = !hit;
    }
  }
  return hit;
}

function inside(lon: number, lat: number) {
  for (const poly of POLYGONS) {
    if (insidePolygon(poly, lon, lat)) return true;
  }
  return false;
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

// Same rejection-sampling fill as the Kingdom, so the map keeps its dot
// density (and its faceted lift) when the rest of the GCC arrives around it.
export function gccMapPositions(count: number, seed = 31) {
  const rand = mulberry32(seed);
  const positions = new Float32Array(count * 3);

  let minLon = 180;
  let maxLon = -180;
  let minLat = 90;
  let maxLat = -90;
  for (const poly of POLYGONS) {
    for (const [lon, lat] of poly) {
      minLon = Math.min(minLon, lon);
      maxLon = Math.max(maxLon, lon);
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
    }
  }

  let i = 0;
  let guard = 0;
  while (i < count && guard < count * 80) {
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
