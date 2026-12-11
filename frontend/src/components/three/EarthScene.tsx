"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import {
  AdditiveBlending,
  BackSide,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  MathUtils,
  NormalBlending,
  SRGBColorSpace,
  Vector3,
  type Group,
  type Mesh,
  type MeshBasicMaterial,
  type PerspectiveCamera,
  type PointsMaterial,
  type ShaderMaterial,
  type SpriteMaterial,
} from "three";
import { scroll } from "./scrollState";
import { landCells } from "./landMask";
import { SAUDI_CITIES, saudiMapPositions, toMap } from "./saudiGeo";
import { gccMapPositions } from "./gccGeo";
import { towerPositions } from "./towerForm";

const DEG = Math.PI / 180;
const GLOBE_RADIUS = 2.2;

// Scratch vector for the per-frame screen-space solve; avoids allocating.
const probe = new Vector3();

// Saudi sits at the front of the globe by construction, so the camera only
// has to dolly in; no need to solve for a rotation that faces the Kingdom.
function onGlobe(lon: number, lat: number, radius = GLOBE_RADIUS): [number, number, number] {
  const latR = lat * DEG;
  const lonR = (lon - 45) * DEG;
  return [
    radius * Math.cos(latR) * Math.sin(lonR),
    radius * Math.sin(latR),
    radius * Math.cos(latR) * Math.cos(lonR),
  ];
}

const DAY = {
  // Engraved light globe: a cool tinted body keeps the sphere reading as a
  // solid, while dark teal coastlines give it crisp detail. Nothing here is
  // dark enough to fight the headline that sits over the stage.
  surface: new Color("#E3F0F5"),
  globe: new Color("#0E7490"),
  map: new Color("#B8861B"),
  hot: new Color("#DFA82C"),
  atmosphere: new Color("#057B9F"),
  // The GCC act gets its own colour, so the peninsula reads as a different
  // territory from the gold Kingdom map it grew out of. It floats on white by
  // then, so it has to be a solid, dark teal rather than a pale one.
  gcc: new Color("#035772"),
  // The tower runs on its own colour, so the third act still reads as a new
  // form even while the last of the map is dissolving.
  build: new Color("#047857"),
};
const NIGHT = {
  globe: new Color("#3DDC97"),
  map: new Color("#E8C77A"),
  hot: new Color("#FFF3C4"),
  atmosphere: new Color("#3DDC97"),
  surface: new Color("#04100C"),
  gcc: new Color("#5CE3B4"),
  build: new Color("#FF9E63"),
};

// Seeded PRNG: the coastline layout must be identical on every mount
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Points scattered over real land cells, so the globe shows continents instead
// of an even dot shell. Cells are shuffled first, so picking a subset for
// low-power devices still spreads dots evenly across every landmass.
function landPositions(count: number) {
  const cells = landCells();
  const rand = mulberry32(9);

  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  const n = Math.min(count, cells.length);
  const positions = new Float32Array(n * 3);

  for (let i = 0; i < n; i++) {
    const [lon, lat] = cells[i];
    // Jitter inside the 1-degree cell so the grid never shows through
    const [x, y, z] = onGlobe(
      lon + (rand() - 0.5) * 0.85,
      lat + (rand() - 0.5) * 0.85,
    );
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }

  return positions;
}

const DUST = {
  day: new Color("#7FB4C4"),
  night: new Color("#3DDC97"),
};
const DUST_ALT = {
  day: new Color("#DFA82C"),
  night: new Color("#E8C77A"),
};

// Markers sit on the map, so the day shot needs a gold that still separates
// from the white sky and the gold Kingdom outline.
const MARKER = {
  day: new Color("#DFA82C"),
  night: new Color("#E8C77A"),
};

// One camera pose per act, keyed to page progress. The rig eases inside each
// segment, so the shot holds while a log is read and travels between logs.
// `at` is the page progress at which a log sits centred in the viewport, so
// the camera settles exactly while that log is being read. Left-aligned logs
// keep the Kingdom right of the copy; the two centred logs sit straight on it.
const SHOTS = [
  { at: 0, pos: new Vector3(0, 0.6, 11), look: new Vector3(0, 0.1, 0) },
  { at: 0.1, pos: new Vector3(1.0, 1.2, 10.2), look: new Vector3(1.4, 0.3, 0) },
  { at: 0.198, pos: new Vector3(4.2, 1.4, 8.6), look: new Vector3(1.6, 0.1, 0) },
  // The GCC act is the widest in the sequence: the peninsula is about twice
  // the width of the Kingdom, so the camera widens before the section that
  // explains it (the "Global possibilities" log) and stays wide until the
  // tower takes over. Widening early is deliberate: it means the growth never
  // runs out of frame, however a given locale changes the page height.
  { at: 0.25, pos: new Vector3(2.4, 1.5, 9.0), look: new Vector3(1.7, 0, 0) },
  { at: 0.335, pos: new Vector3(1.0, 1.5, 8.9), look: new Vector3(1.8, -0.05, 0) },
  { at: 0.5, pos: new Vector3(3.6, 0.7, 8.8), look: new Vector3(1.8, 0, 0) },
  { at: 0.667, pos: new Vector3(0.3, 1.9, 9.2), look: new Vector3(1.8, -0.1, 0) },
  { at: 0.85, pos: new Vector3(1.5, 1.0, 8.4), look: new Vector3(1.6, 0.0, 0) },
  { at: 0.94, pos: new Vector3(1.2, 0.6, 6.9), look: new Vector3(2.3, 0.3, 0) },
  // Pulled back from the old close-up: the tower is taller than the flat map,
  // so the last shot has to keep its mast inside the frame.
  { at: 1, pos: new Vector3(1.5, 0.9, 6.4), look: new Vector3(2.5, 0.45, 0) },
] as const;

const CAMERA_PATH = new CatmullRomCurve3(SHOTS.map((s) => s.pos));
const AIM_PATH = new CatmullRomCurve3(SHOTS.map((s) => s.look));
const SEGMENTS = SHOTS.length - 1;
const look = new Vector3();

// Page progress -> curve parameter. Catmull-Rom is uniform in its parameter,
// so the easing has to happen here for the shots to land on their chapters.
function shotParameter(p: number) {
  if (p <= SHOTS[0].at) return 0;
  for (let i = 1; i < SHOTS.length; i++) {
    if (p <= SHOTS[i].at) {
      const t = (p - SHOTS[i - 1].at) / (SHOTS[i].at - SHOTS[i - 1].at);
      return (i - 1 + t * t * (3 - 2 * t)) / SEGMENTS;
    }
  }
  return 1;
}

const POINT_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uMorph;
  uniform float uGcc;
  uniform float uForm;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uLight;
  uniform vec3 uGlobeColor;
  uniform vec3 uMapColor;
  uniform vec3 uHotColor;
  uniform vec3 uGccColor;
  uniform vec3 uBuildColor;

  attribute vec3 aMap;
  attribute vec3 aGcc;
  attribute vec3 aBuild;
  attribute float aTone;
  attribute float aRandom;
  attribute float aDelay;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Staggered so the globe dissolves in waves instead of all at once
    float m = smoothstep(0.0, 1.0, clamp((uMorph - aDelay * 0.45) / 0.55, 0.0, 1.0));

    vec3 p = mix(position, aMap, m);

    // Outward bulge mid-flight: the planet bursts, then settles into the map
    vec3 dir = normalize(position + vec3(0.0001));
    p += dir * sin(m * 3.14159265) * (0.5 + aRandom * 1.4);

    // Second act: the Kingdom is the anchor, so the neighbours are grown
    // outward around it. A shallow hop keeps the two outlines from sliding
    // through each other in one plane.
    float g = smoothstep(0.0, 1.0, clamp((uGcc - aDelay * 0.35) / 0.65, 0.0, 1.0));
    p = mix(p, aGcc, g);
    p.z += sin(g * 3.14159265) * (0.3 + aRandom * 0.8);

    // Third burst: the whole peninsula lets go and the points rise before the
    // tower catches them. Staggered again, so the map is dismantled in waves.
    float f = smoothstep(0.0, 1.0, clamp((uForm - aRandom * 0.4) / 0.6, 0.0, 1.0));
    vec3 lift = normalize(vec3(aGcc.x * 0.3, 1.0, 0.55 + aRandom * 0.9));
    p += lift * sin(f * 3.14159265) * (0.7 + aRandom * 1.1);
    p = mix(p, aBuild, f);

    // Gentle breathing while a map is formed; the tower itself stands still
    p.z += sin(uTime * 0.7 + aRandom * 6.2831) * 0.05 * m * (1.0 - g) * (1.0 - f);

    vec3 color = mix(uGlobeColor, uMapColor, m);
    color = mix(color, uHotColor, step(0.965, aRandom) * (1.0 - m));
    color = mix(color, uGccColor, g);
    // Tone splits the tower into lit structure and dark glass, which is what
    // stops the finished model reading as an even point cloud.
    vec3 buildColor = uBuildColor * mix(0.42, 1.32, aTone);
    color = mix(color, buildColor, f);
    vColor = color;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // The day shot needs slightly larger dots: on white the haze between them
    // is what erases the planet, not the dots themselves.
    gl_PointSize =
      uSize * uPixelRatio * (0.6 + aRandom * 1.5) * (14.0 / -mv.z) *
      mix(1.0, 1.15, uLight);
    // A half-transparent dot reads as bright light on black but as pale wash
    // on white, so the day shot draws them solid.
    vAlpha = mix(0.55 + 0.45 * m, 1.0, uLight);
  }
`;

const POINT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
    #include <colorspace_fragment>
  }
`;

const RIM_VERT = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mv.xyz);
    gl_Position = projectionMatrix * mv;
  }
`;

const RIM_FRAG = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec3 vNormal;
  varying vec3 vView;

  void main() {
    float rim = pow(1.0 - abs(dot(vNormal, vView)), 3.0);
    gl_FragColor = vec4(uColor, rim * uOpacity);
  }
`;

// Stop rendering entirely while the stage is off screen
function FrameController() {
  const setFrameloop = useThree((s) => s.setFrameloop);

  useEffect(() => {
    setFrameloop(scroll.active ? "always" : "never");
    scroll.onActive = (active) => setFrameloop(active ? "always" : "never");
    return () => {
      scroll.onActive = null;
    };
  }, [setFrameloop]);

  return null;
}

function ThemeDriver() {
  const ready = useRef(false);

  useFrame((_, delta) => {
    // The scene follows the theme: a white planet under a flat slate sky by
    // day, the night shot once `.dark` is on the document.
    const target = document.documentElement.classList.contains("dark") ? 1 : 0;
    scroll.dark = ready.current
      ? MathUtils.damp(scroll.dark, target, 4, delta)
      : target;
    ready.current = true;
  });

  return null;
}

function CameraRig() {
  useFrame((state, delta) => {
    scroll.smooth = MathUtils.damp(scroll.smooth, scroll.progress, 3.2, delta);
    const u = shotParameter(scroll.smooth);
    CAMERA_PATH.getPoint(u, state.camera.position);
    AIM_PATH.getPoint(u, look);

    // Phones keep the map centred and small, so they only get a gentle dolly
    // instead of the full orbit, which would swing the Kingdom off screen.
    const aspect = state.size.width / state.size.height;
    const wide = MathUtils.smoothstep(aspect, 1.0, 1.55);
    state.camera.position.x = MathUtils.lerp(0, state.camera.position.x, wide);
    state.camera.position.y = MathUtils.lerp(1.75, state.camera.position.y, wide);
    state.camera.position.z = MathUtils.lerp(
      8.3 - u * 0.9,
      state.camera.position.z,
      wide,
    );
    look.x = MathUtils.lerp(0, look.x, wide);
    look.y = MathUtils.lerp(1.6, look.y, wide);

    state.camera.lookAt(look);
    // A few degrees of roll scrubbed by the page, like a drifting camera
    state.camera.rotation.z = Math.sin(u * Math.PI * 2.2) * 0.016 * wide;
  });

  return null;
}

// Bright marker on the globe's Saudi position. It is scrubbed by the same
// morph value as the globe, so it dissolves over the first ~40% of the
// transition and comes back when the scroll reverses.
function KingdomBeacon({ morph }: { morph: RefObject<number> }) {
  const group = useRef<Group>(null);
  const glow = useRef<Group>(null);
  const pinMat = useRef<MeshBasicMaterial>(null);
  const glowMat = useRef<MeshBasicMaterial>(null);
  const position = useMemo(() => onGlobe(45, 24, GLOBE_RADIUS + 0.02), []);

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    // Remap the first 40% of the morph range to 0-1, eased in and out, so the
    // pointer is gone well before the map finishes forming.
    const dissolve = MathUtils.smoothstep(morph.current, 0.02, 0.42);
    const fade = 1 - dissolve;

    // Once fully dissolved, skip drawing so the additive glow cannot flicker
    // or z-fight with the map; scrolling back up brings it straight back.
    g.visible = fade > 0.002;
    if (!g.visible) {
      if (pinMat.current) pinMat.current.opacity = 0;
      if (glowMat.current) glowMat.current.opacity = 0;
      return;
    }

    const pulse = 1 + Math.sin(state.clock.elapsedTime * 2.4) * 0.18 * fade;
    g.scale.setScalar(pulse * fade);

    if (pinMat.current) {
      pinMat.current.opacity = fade;
      pinMat.current.color.lerpColors(MARKER.day, MARKER.night, scroll.dark);
    }
    if (glowMat.current) {
      glowMat.current.opacity = 0.22 * fade;
      glowMat.current.color.lerpColors(MARKER.day, MARKER.night, scroll.dark);
    }
    // The glow expands as it fades, dissolving into the forming map
    if (glow.current) glow.current.scale.setScalar(1 + dissolve * 0.9);
  });

  return (
    <group ref={group} position={position}>
      <mesh>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshBasicMaterial
          ref={pinMat}
          color="#DFA82C"
          transparent
          opacity={1}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      <group ref={glow}>
        <mesh>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial
            ref={glowMat}
            color="#DFA82C"
            transparent
            opacity={0.22}
            blending={AdditiveBlending}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

// City markers belong to the map, so they dissolve as the tower rises
function KingdomCities({
  morph,
  gcc,
  form,
}: {
  morph: RefObject<number>;
  gcc: RefObject<number>;
  form: RefObject<number>;
}) {
  const material = useRef<PointsMaterial>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(SAUDI_CITIES.length * 3);
    SAUDI_CITIES.forEach((city, i) => {
      const [x, y, z] = toMap(city.lon, city.lat, 0.34);
      arr[i * 3] = x;
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = z;
    });
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (material.current) {
      material.current.opacity = MathUtils.damp(
        material.current.opacity,
        morph.current * 0.95 * (1 - gcc.current) * (1 - form.current),
        6,
        delta,
      );
      material.current.color.lerpColors(MARKER.day, MARKER.night, scroll.dark);
    }
  });

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        ref={material}
        color="#DFA82C"
        size={0.1}
        sizeAttenuation
        transparent
        opacity={0}
        depthWrite={false}
        toneMapped={false}
      />
    </points>
  );
}

function Planet() {
  const group = useRef<Group>(null);
  const pointsMat = useRef<ShaderMaterial>(null);
  const rimMat = useRef<ShaderMaterial>(null);
  const surface = useRef<Mesh>(null);
  const surfaceMat = useRef<MeshBasicMaterial>(null);
  const morph = useRef(0);
  const gcc = useRef(0);
  const form = useRef(0);
  const spin = useRef(0);

  // Safe: this component never renders on the server
  const isMobile = useMemo(() => window.innerWidth < 768, []);
  // The tower spends its budget on floor rings, so it needs a denser cloud
  // than the globe did to read as a building rather than a sketch.
  const count = isMobile ? 6000 : 13000;

  const { globe, map, gulf, build, tone, random, delay, uniforms, mapBox, gccBox } =
    useMemo(() => {
    const globePositions = landPositions(count);
    const tower = towerPositions(count);

    // Real outlines, not assumed ones: the maps are not centred on the group
    // origin, so the placement solve needs their actual extents.
    const box = (a: Float32Array) => {
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < a.length; i += 3) {
        minX = Math.min(minX, a[i]);
        maxX = Math.max(maxX, a[i]);
        minY = Math.min(minY, a[i + 1]);
        maxY = Math.max(maxY, a[i + 1]);
      }
      return { minX, maxX, minY, maxY };
    };

    const rand = new Float32Array(count);
    const del = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      // Deterministic hash; avoids Math.random in render
      rand[i] = ((i * 9301 + 49297) % 233280) / 233280;
      del[i] = rand[i];
    }

    const mapPositions = saudiMapPositions(count, 23);
    const gccPositions = gccMapPositions(count);

    return {
      globe: globePositions,
      map: mapPositions,
      gulf: gccPositions,
      build: tower.positions,
      tone: tower.tones,
      random: rand,
      delay: del,
      mapBox: box(mapPositions),
      gccBox: box(gccPositions),
      uniforms: {
        uTime: { value: 0 },
        uMorph: { value: 0 },
        uGcc: { value: 0 },
        uForm: { value: 0 },
        uSize: { value: isMobile ? 1.9 : 1.6 },
        uPixelRatio: { value: 1 },
        uLight: { value: 0 },
        uGlobeColor: { value: NIGHT.globe.clone() },
        uMapColor: { value: NIGHT.map.clone() },
        uHotColor: { value: NIGHT.hot.clone() },
        uGccColor: { value: NIGHT.gcc.clone() },
        uBuildColor: { value: NIGHT.build.clone() },
      },
    };
  }, [count, isMobile]);

  const rimUniforms = useMemo(
    () => ({
      uColor: { value: NIGHT.atmosphere.clone() },
      uOpacity: { value: 0.55 },
    }),
    [],
  );

  useFrame((state, delta) => {
    const k = scroll.dark;

    // The map must be formed within the opening shot of scrolling; anything
    // slower reads as a loading state rather than a transition. The opening is
    // one of six chapters, so its share of the page ends around 0.17.
    const targetMorph = MathUtils.smoothstep(scroll.smooth, 0.005, 0.075);
    morph.current = MathUtils.damp(morph.current, targetMorph, 5, delta);

    // Third act: the map holds through the middle logs, then breaks up into the
    // tower over the closing chapters. Damped rather than eased directly so a
    // fast flick still plays the whole transformation.
    const targetForm = MathUtils.smoothstep(scroll.smooth, 0.78, 0.92);
    form.current = MathUtils.damp(form.current, targetForm, 4, delta);

    // Second act: the Kingdom widens into the whole peninsula as the "Global
    // possibilities" log scrolls in, so the map is the GCC by the time the
    // section is centred. It then holds through the middle logs.
    const targetGcc = MathUtils.smoothstep(scroll.smooth, 0.22, 0.35);
    gcc.current = MathUtils.damp(gcc.current, targetGcc, 4, delta);

    const fade = MathUtils.smoothstep(scroll.smooth, 0.075, 0.25);
    // A bounded sway, not a full rotation: the Kingdom has to stay on the
    // visible face long enough for the beacon to read.
    spin.current = Math.sin(state.clock.elapsedTime * 0.09) * 0.35;

    const g = group.current;
    if (g) {
      // Unwind the spin while the globe dissolves, so the map always lands
      // in the same orientation regardless of when the user scrolls.
      g.rotation.y = spin.current * (1 - fade) + form.current * 0.34;
      g.rotation.x = MathUtils.lerp(0.26, 0, morph.current);
      g.rotation.z = MathUtils.lerp(0.18, 0, morph.current);

      // On wide screens the copy sits on the left, so the planet keeps to the
      // right. On phones it shrinks and rises into the free space above the
      // text instead of filling the screen behind it.
      const aspect = state.size.width / state.size.height;
      const wide = aspect > 1.1;
      const narrow = aspect < 0.9;
      // The flat maps are placed by asking the camera where they would land:
      // project the group's origin and one world unit beside it, then solve for
      // the offset that keeps each real outline inside the frame. A fixed world
      // offset drifts off screen, because the camera dollies and re-aims while
      // the map is on screen. The Kingdom takes the left; widening to the GCC
      // carries the peninsula across to the right. The globe's opening position
      // (2.0) and the tower's framing (2.6) are untouched.
      const cam = state.camera as PerspectiveCamera;
      // The rig has already posed the camera this frame, so refresh its matrices
      // before projecting; otherwise the solve lags a frame behind the scroll.
      cam.updateMatrixWorld();
      probe.set(0, 0, g.position.z).project(cam);
      const originX = probe.x * 0.5 + 0.5;
      const originY = probe.y * 0.5 + 0.5;
      probe.set(1, 0, g.position.z).project(cam);
      const perUnit = Math.max(1e-4, probe.x * 0.5 + 0.5 - originX);
      const perUnitY = perUnit * aspect;
      const margin = 0.06;
      // The dots sit up to 0.3 above the map plane, so they project slightly
      // wider than the flat bounds; pad the outline before fitting it.
      const pad = 0.35;

      // Park a map against one edge, measured from its own bounds. If it is
      // wider than the frame it is centred instead, so neither edge is cut.
      const place = (b: typeof mapBox, edge: "left" | "right") => {
        const minX = b.minX - pad;
        const maxX = b.maxX + pad;
        const x =
          edge === "left"
            ? (margin - originX) / perUnit - minX
            : (1 - margin - originX) / perUnit - maxX;
        const left = originX + perUnit * (x + minX);
        const right = originX + perUnit * (x + maxX);
        // The edge lands exactly on the margin, so compare with slack: a bare
        // `<` would trip on floating point and fall back to the centred case.
        return left < margin - 1e-3 || right > 1 - margin + 1e-3
          ? (0.5 - originX) / perUnit - (b.minX + b.maxX) / 2
          : x;
      };

      const flatX = MathUtils.lerp(
        place(mapBox, "left"),
        place(gccBox, "right"),
        gcc.current,
      );
      const towerX = MathUtils.lerp(flatX, 2.6, form.current);

      // Vertical guard: only lift or drop the map if its outline would cross
      // the top or bottom edge. The opening and the tower keep y = 0.
      const minY = MathUtils.lerp(mapBox.minY, gccBox.minY, gcc.current) - pad;
      const maxY = MathUtils.lerp(mapBox.maxY, gccBox.maxY, gcc.current) + pad;
      let flatY = 0;
      const top = originY + perUnitY * maxY;
      const bottom = originY + perUnitY * minY;
      if (top > 1 - margin) flatY -= (top - (1 - margin)) / perUnitY;
      if (bottom < margin) flatY += (margin - bottom) / perUnitY;
      const towerY = MathUtils.lerp(flatY, 0, form.current);

      g.position.x = MathUtils.damp(
        g.position.x,
        wide ? MathUtils.lerp(2.0, towerX, morph.current) : 0,
        4,
        delta,
      );
      g.position.y = MathUtils.damp(
        g.position.y,
        narrow ? 1.7 : MathUtils.lerp(0, towerY, morph.current),
        4,
        delta,
      );
      g.scale.setScalar(
        MathUtils.damp(g.scale.x, narrow ? 0.46 : 1, 4, delta),
      );
    }

    const u = pointsMat.current?.uniforms;
    if (u) {
      u.uTime.value = state.clock.elapsedTime;
      u.uMorph.value = morph.current;
      u.uGcc.value = gcc.current;
      u.uForm.value = form.current;
      u.uPixelRatio.value = state.gl.getPixelRatio();
      u.uLight.value = 1 - k;
      u.uGlobeColor.value.lerpColors(DAY.globe, NIGHT.globe, k);
      u.uMapColor.value.lerpColors(DAY.map, NIGHT.map, k);
      u.uHotColor.value.lerpColors(DAY.hot, NIGHT.hot, k);
      u.uGccColor.value.lerpColors(DAY.gcc, NIGHT.gcc, k);
      u.uBuildColor.value.lerpColors(DAY.build, NIGHT.build, k);
    }
    if (rimMat.current) {
      rimMat.current.uniforms.uColor.value.lerpColors(
        DAY.atmosphere,
        NIGHT.atmosphere,
        k,
      );
      // The shell belongs to the planet; dissolve it with the globe
      rimMat.current.uniforms.uOpacity.value =
        // Additive light washes out on the light theme, so keep it faint there
        // but strong enough to trace the planet against the white sky
        MathUtils.lerp(0.55, 0.6, k) * (1 - morph.current);
    }

    if (surfaceMat.current) {
      surfaceMat.current.color.lerpColors(DAY.surface, NIGHT.surface, k);
    }

    // The opaque body hides the far hemisphere, which is what makes the globe
    // read as a planet rather than a ball of dots. Shrink it as the map forms.
    const s = surface.current;
    if (s) {
      s.visible = morph.current < 0.6;
      s.scale.setScalar(Math.max(0.02, 1 - morph.current * 1.6));
    }
  });

  return (
    <group ref={group}>
      {/* Planet body: occludes the back of the point cloud */}
      <mesh ref={surface} scale={0.995} renderOrder={-2}>
        <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
        <meshBasicMaterial ref={surfaceMat} toneMapped={false} />
      </mesh>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[globe, 3]} />
          <bufferAttribute attach="attributes-aMap" args={[map, 3]} />
          <bufferAttribute attach="attributes-aGcc" args={[gulf, 3]} />
          <bufferAttribute attach="attributes-aBuild" args={[build, 3]} />
          <bufferAttribute attach="attributes-aTone" args={[tone, 1]} />
          <bufferAttribute attach="attributes-aRandom" args={[random, 1]} />
          <bufferAttribute attach="attributes-aDelay" args={[delay, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={pointsMat}
          uniforms={uniforms}
          vertexShader={POINT_VERT}
          fragmentShader={POINT_FRAG}
          transparent
          depthWrite={false}
          blending={NormalBlending}
          toneMapped={false}
        />
      </points>

      {/* Atmosphere shell: only the rim is visible, so the planet reads as lit */}
      <mesh scale={1.06} renderOrder={-1}>
        <sphereGeometry args={[GLOBE_RADIUS, 48, 48]} />
        <shaderMaterial
          ref={rimMat}
          uniforms={rimUniforms}
          vertexShader={RIM_VERT}
          fragmentShader={RIM_FRAG}
          transparent
          side={BackSide}
          // The planet body would otherwise depth-cull its own glow
          depthTest={false}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      <KingdomBeacon morph={morph} />
      <KingdomCities morph={morph} gcc={gcc} form={form} />
    </group>
  );
}

const AMBIENT_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uOpacity;
  uniform vec3 uColor;
  uniform vec3 uColorAlt;

  attribute float aRandom;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    // Slow drift, so the field feels alive instead of like a static starfield
    vec3 p = position;
    p.y += sin(uTime * 0.12 + aRandom * 6.2831) * 0.7;
    p.x += cos(uTime * 0.09 + aRandom * 6.2831) * 0.6;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.45 + aRandom) * (22.0 / -mv.z);

    float twinkle = 0.55 + 0.45 * sin(uTime * 0.55 + aRandom * 12.566);
    vAlpha = uOpacity * twinkle;
    vColor = mix(uColor, uColorAlt, step(0.75, aRandom));
  }
`;

const AMBIENT_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    gl_FragColor = vec4(vColor, smoothstep(0.5, 0.0, d) * vAlpha);
    #include <colorspace_fragment>
  }
`;

// Two soft colour washes give the dust some depth to sit in front of
function AmbientGlow() {
  const green = useRef<SpriteMaterial>(null);
  const gold = useRef<SpriteMaterial>(null);

  const texture = useMemo(() => {
    const size = 128;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      const gradient = ctx.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2,
      );
      gradient.addColorStop(0, "rgba(255,255,255,0.95)");
      gradient.addColorStop(0.5, "rgba(255,255,255,0.3)");
      gradient.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new CanvasTexture(canvas);
    tex.colorSpace = SRGBColorSpace;
    return tex;
  }, []);

  useFrame(() => {
    // Additive light is only worth it on the dark theme
    const k = scroll.dark;
    if (green.current) green.current.opacity = MathUtils.lerp(0.0, 0.16, k);
    if (gold.current) gold.current.opacity = MathUtils.lerp(0.0, 0.1, k);
  });

  return (
    <group>
      <sprite position={[-7, 4.5, -22]} scale={[28, 28, 1]}>
        <spriteMaterial
          ref={green}
          map={texture}
          color="#14A35E"
          transparent
          opacity={0.16}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
      <sprite position={[9, -4, -26]} scale={[32, 32, 1]}>
        <spriteMaterial
          ref={gold}
          map={texture}
          color="#C9A24B"
          transparent
          opacity={0.1}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

// Page-wide depth field. It lives behind the planet, so it is what keeps the
// background three-dimensional once the globe has turned into the map.
function AmbientField({ count }: { count: number }) {
  const group = useRef<Group>(null);
  const material = useRef<ShaderMaterial>(null);
  const pointer = useRef({ x: 0, y: 0 });

  const { positions, random, uniforms } = useMemo(() => {
    const rand = mulberry32(77);
    const pos = new Float32Array(count * 3);
    const rnd = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 34;
      pos[i * 3 + 1] = (rand() - 0.5) * 20;
      pos[i * 3 + 2] = -22 + rand() * 16;
      rnd[i] = rand();
    }

    return {
      positions: pos,
      random: rnd,
      uniforms: {
        uTime: { value: 0 },
        uSize: { value: 2.4 },
        uPixelRatio: { value: 1 },
        uOpacity: { value: 0.6 },
        uColor: { value: DUST.night.clone() },
        uColorAlt: { value: DUST_ALT.night.clone() },
      },
    };
  }, [count]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    const m = material.current;
    if (!g || !m) return;

    const k = scroll.dark;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uPixelRatio.value = state.gl.getPixelRatio();
    m.uniforms.uColor.value.lerpColors(DUST.day, DUST.night, k);
    m.uniforms.uColorAlt.value.lerpColors(DUST_ALT.day, DUST_ALT.night, k);
    m.uniforms.uOpacity.value = MathUtils.lerp(0.4, 0.62, k);

    g.position.x = MathUtils.damp(g.position.x, pointer.current.x * 1.1, 2, delta);
    g.position.y = MathUtils.damp(
      g.position.y,
      -pointer.current.y * 0.8,
      2,
      delta,
    );
  });

  return (
    <group ref={group}>
      <AmbientGlow />
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-aRandom" args={[random, 1]} />
        </bufferGeometry>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={AMBIENT_VERT}
          fragmentShader={AMBIENT_FRAG}
          transparent
          depthWrite={false}
          blending={NormalBlending}
          toneMapped={false}
        />
      </points>
    </group>
  );
}

export default function EarthScene() {
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <Canvas
      camera={{ position: [0, 0.6, 11], fov: 48, near: 0.1, far: 120 }}
      dpr={[1, 1.4]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <SceneReady />
      <ThemeDriver />
      <NightSky count={isMobile ? 700 : 1800} />
      <AmbientField count={isMobile ? 260 : 520} />
      {/* Order matters: the clock and the camera are posed before the planet
          projects against them, so the map placement never lags a frame. */}
      <FrameController />
      <CameraRig />
      <Planet />
    </Canvas>
  );
}

// Signals the first-visit curtain that the opening shot has a frame to show.
function SceneReady() {
  const fired = useRef(false);

  useFrame(() => {
    if (fired.current) return;
    fired.current = true;
    document.documentElement.dataset.scene = "ready";
    window.dispatchEvent(new Event("site:scene-ready"));
  });

  return null;
}

function NightSky({ count }: { count: number }) {
  const group = useRef<Group>(null);

  useFrame(() => {
    // The sky belongs to the opening only; once the camera has descended to the
    // map, stars behind it would flatten the shot.
    if (group.current) {
      group.current.visible = scroll.dark > 0.5 && scroll.smooth < 0.3;
    }
  });

  return (
    <group ref={group}>
      <Stars radius={80} depth={40} count={count} factor={4} fade />
    </group>
  );
}
