// The last form of the opening scene. Once the GCC has been mapped, the same
// points lift off the peninsula and rebuild as a tower.
//
// This is deliberately more architecture than box: a chamfered, tapering
// silhouette with a plinth, a podium, two setbacks, a cornice, a crown, a
// needle spire and a ground plate. Floors are sampled as closed perimeter
// rings, which is what makes the floor lines read as slabs instead of noise,
// and twelve vertical columns are traced up the facade for structure.
//
// Every point also carries a `tone`, used by the shader to separate bright
// structural lines from dark glass. Buffers are preallocated at `count`, so the
// tower costs exactly what the globe did.

type Point2 = [number, number];
type Section = { hw: number; hd: number; c: number };

const BASE_Y = -1.5;
const CROWN_Y = 2.12;
const SPIRE_TOP = 2.94;
const FLOORS = 46;

// Height-indexed cross sections. Hard steps between segments are the terraces;
// the easing inside a segment is the taper.
const PROFILE: { y0: number; y1: number; from: Section; to: Section }[] = [
  // plinth
  { y0: -1.5, y1: -1.34, from: { hw: 1.18, hd: 0.86, c: 0.11 }, to: { hw: 1.18, hd: 0.86, c: 0.11 } },
  // podium block
  { y0: -1.34, y1: -0.5, from: { hw: 1.02, hd: 0.74, c: 0.1 }, to: { hw: 1.02, hd: 0.74, c: 0.1 } },
  // lower shaft
  { y0: -0.5, y1: 0.62, from: { hw: 0.82, hd: 0.6, c: 0.09 }, to: { hw: 0.74, hd: 0.55, c: 0.08 } },
  // upper shaft
  { y0: 0.62, y1: 1.46, from: { hw: 0.62, hd: 0.46, c: 0.07 }, to: { hw: 0.56, hd: 0.42, c: 0.06 } },
  // cornice overhang
  { y0: 1.46, y1: 1.62, from: { hw: 0.5, hd: 0.38, c: 0.05 }, to: { hw: 0.47, hd: 0.36, c: 0.05 } },
  // crown
  { y0: 1.62, y1: CROWN_Y, from: { hw: 0.42, hd: 0.32, c: 0.05 }, to: { hw: 0.29, hd: 0.23, c: 0.035 } },
];

const FINS = 12;
const FACADE_TONE = 0.16;
const RING_TONE = 0.75;
const FIN_TONE = 1;
const SPIRE_TONE = 0.95;
const PLATE_TONE = 0.3;

function clamp01(v: number) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function sectionAt(y: number): Section {
  if (y <= PROFILE[0].y0) return PROFILE[0].from;
  for (const seg of PROFILE) {
    if (y <= seg.y1) {
      const t = clamp01((y - seg.y0) / (seg.y1 - seg.y0));
      return {
        hw: lerp(seg.from.hw, seg.to.hw, t),
        hd: lerp(seg.from.hd, seg.to.hd, t),
        c: lerp(seg.from.c, seg.to.c, t),
      };
    }
  }
  return PROFILE[PROFILE.length - 1].to;
}

// The eight corners of a chamfered rectangle, counter-clockwise from +x/+z.
function corners(s: Section): Point2[] {
  const { hw, hd, c } = s;
  return [
    [hw - c, hd],
    [hw, hd - c],
    [hw, -(hd - c)],
    [hw - c, -hd],
    [-(hw - c), -hd],
    [-hw, -(hd - c)],
    [-hw, hd - c],
    [-(hw - c), hd],
  ];
}

// Point at arc-length fraction `t` around a closed polygon. Even arc-length
// spacing is what keeps the floor lines unbroken where the chamfer shortens
// the sides.
function perimeterAt(cs: Point2[], t: number): Point2 {
  const lens: number[] = [];
  let total = 0;
  for (let i = 0; i < cs.length; i++) {
    const a = cs[i];
    const b = cs[(i + 1) % cs.length];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    lens.push(l);
    total += l;
  }

  let d = (((t % 1) + 1) % 1) * total;
  for (let i = 0; i < cs.length; i++) {
    if (d <= lens[i] || i === cs.length - 1) {
      const a = cs[i];
      const b = cs[(i + 1) % cs.length];
      const k = lens[i] > 1e-6 ? d / lens[i] : 0;
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    d -= lens[i];
  }
  return cs[0];
}

// Seeded PRNG so the tower is identical on every mount and resize
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function towerPositions(count: number, seed = 41) {
  const rand = mulberry32(seed);
  const positions = new Float32Array(count * 3);
  const tones = new Float32Array(count);
  let i = 0;

  // Sub-pixel jitter keeps the rings from looking printed; anything wider
  // would break the floor lines the whole model is built from.
  const add = (x: number, y: number, z: number, tone: number) => {
    if (i >= count) return;
    positions[i * 3] = x + (rand() - 0.5) * 0.01;
    positions[i * 3 + 1] = y + (rand() - 0.5) * 0.01;
    positions[i * 3 + 2] = z + (rand() - 0.5) * 0.01;
    tones[i] = tone;
    i++;
  };

  // Budget per feature, so the model keeps its proportions at any point count
  const ringBudget = Math.round(count * 0.62);
  const finBudget = Math.round(count * 0.1);
  const spireBudget = Math.round(count * 0.04);
  const plateBudget = Math.round(count * 0.08);
  const facadeBudget = Math.max(
    0,
    count - ringBudget - finBudget - spireBudget - plateBudget,
  );

  // 1. Floor rings, one closed perimeter per storey
  let ringUsed = 0;
  for (let f = 0; f < FLOORS; f++) {
    const t = f / (FLOORS - 1);
    const y = BASE_Y + t * (CROWN_Y - BASE_Y);
    const cs = corners(sectionAt(y));
    const target = Math.round((ringBudget * (f + 1)) / FLOORS);
    const m = Math.max(4, target - ringUsed);
    ringUsed += m;
    for (let p = 0; p < m; p++) {
      const [x, z] = perimeterAt(cs, p / m);
      add(x, y, z, RING_TONE);
    }
  }

  // 2. Structural columns, traced from the plinth to the crown
  const finSteps = Math.max(2, Math.floor(finBudget / FINS));
  for (let col = 0; col < FINS; col++) {
    const t = col / FINS;
    for (let s = 0; s < finSteps; s++) {
      const k = s / (finSteps - 1);
      const y = BASE_Y + k * (CROWN_Y - BASE_Y);
      const [x, z] = perimeterAt(corners(sectionAt(y)), t);
      add(x, y, z, FIN_TONE);
    }
  }

  // 3. Spire: a square needle that closes to a point above the crown
  const spireSteps = Math.max(2, Math.floor(spireBudget / 4));
  for (let s = 0; s < spireSteps; s++) {
    const k = s / (spireSteps - 1);
    const y = CROWN_Y + 0.02 + k * (SPIRE_TOP - CROWN_Y - 0.02);
    const h = 0.16 * (1 - k) + 0.006;
    const cornersXZ: Point2[] = [
      [h, h],
      [-h, h],
      [-h, -h],
      [h, -h],
    ];
    for (const [x, z] of cornersXZ) add(x, y, z, SPIRE_TONE);
  }

  // 4. Sparse glass, so the facades read solid at a glancing angle
  for (let k = 0; k < facadeBudget; k++) {
    const y = BASE_Y + rand() * (CROWN_Y - BASE_Y);
    const s = sectionAt(y);
    const face = Math.floor(rand() * 4);
    const u = (rand() * 2 - 1) * 0.92;
    if (face < 2) {
      add(u * s.hw, y, (face === 0 ? 1 : -1) * s.hd, FACADE_TONE);
    } else {
      add((face === 2 ? 1 : -1) * s.hw, y, u * s.hd, FACADE_TONE);
    }
  }

  // 5. Ground plate, elliptical to match the footprint and ground the model
  for (let k = 0; k < plateBudget; k++) {
    const angle = rand() * Math.PI * 2;
    const r = 0.62 + Math.sqrt(rand()) * 1.3;
    add(Math.cos(angle) * r * 1.05, BASE_Y - 0.03, Math.sin(angle) * r * 0.82, PLATE_TONE);
  }

  // Budget rounding can leave a few points unassigned; seed them back onto the
  // facade rather than leave the buffer at the origin.
  while (i < count) {
    const f = Math.floor(rand() * FLOORS);
    const y = BASE_Y + (f / (FLOORS - 1)) * (CROWN_Y - BASE_Y);
    const [x, z] = perimeterAt(corners(sectionAt(y)), rand());
    add(x, y, z, RING_TONE);
  }

  return { positions, tones };
}
