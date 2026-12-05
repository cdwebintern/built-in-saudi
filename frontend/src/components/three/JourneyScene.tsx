"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Sparkles, Stars } from "@react-three/drei";
import {
  AdditiveBlending,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  MathUtils,
  PlaneGeometry,
  SRGBColorSpace,
  Vector3,
  type AmbientLight,
  type DirectionalLight,
  type Fog,
  type Group,
  type HemisphereLight,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
  type ShaderMaterial,
  type PerspectiveCamera,
} from "three";
import { scroll } from "./scrollState";

// ---------------------------------------------------------------------------
// Look of the scene in each theme. Edit these to restyle it.
// ---------------------------------------------------------------------------
const NIGHT = {
  sky: new Color("#07100D"),
  terrain: new Color("#3f6f59"),
  hemiSky: new Color("#8fd6b8"),
  hemiGround: new Color("#0b1a14"),
  key: new Color("#c9e8dc"),
  moonLit: new Color("#F6EBC8"), // moon face, lit side
  moonShade: new Color("#C7A55A"), // moon face, shaded side and craters
  moonRing: new Color("#C9A24B"), // outline ring
  glow: new Color("#E8C77A"), // halo
};
const DAY = {
  sky: new Color("#e9dcc0"),
  terrain: new Color("#d9bd86"),
  hemiSky: new Color("#ffffff"),
  hemiGround: new Color("#b8945a"),
  key: new Color("#ffe9b8"),
  moonLit: new Color("#FFF8E4"),
  moonShade: new Color("#E2CB8C"),
  moonRing: new Color("#A8822E"),
  glow: new Color("#D9B35A"),
};

// One camera position + one look-at point per scene (4 scenes)
const POSITIONS = new CatmullRomCurve3([
  new Vector3(0, 3.2, 16), // 0: hero, far away
  new Vector3(-5, 2.4, 9), // 1: approaching from the left
  new Vector3(5, 3.6, 5), // 2: passing on the right
  new Vector3(0, 1.0, 3.2), // 3: low over the sand
]);
const TARGETS = new CatmullRomCurve3([
  new Vector3(0, 3.0, 0),
  new Vector3(0, 2.8, 0),
  new Vector3(0, 3.0, 0),
  new Vector3(0, 2.6, 0),
]);
const look = new Vector3();

// The moon's path on screen, one point per scene: (x, y) in screen units,
// where x is left/right of center and y is up from center.
const MOON_PATH = new CatmullRomCurve3([
  new Vector3(0, 3, 0), // 0: low on the horizon
  new Vector3(7, 11, 0), // 1: rising, drifting right (text is on the left)
  new Vector3(3, 17, 0), // 2: climbing
  new Vector3(0, 19, 0), // 3: high in the sky
]);
const moonPoint = new Vector3();

// ---------------------------------------------------------------------------
// Stylized moon: a flat disc with soft shading, simple craters and a thin ring.
// Drawn by a small shader, so it is always a perfect circle.
// ---------------------------------------------------------------------------
const MOON_RADIUS = 5; // size on screen
const MOON_DISTANCE = 55; // how far in front of the camera the moon sits
const MOON_PATH_TOP = 19; // highest y in MOON_PATH (keep in sync with that list)
const RING_SCALE = 1.25; // moon + outline ring, relative to MOON_RADIUS
const HEADER_PX = 64; // navbar height (4rem). Change it if your header differs
const GLOW_RADIUS = 22;
const PAD = 1.35; // extra room around the disc for the outline ring

const MOON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const MOON_FRAG = /* glsl */ `
  varying vec2 vUv;
  uniform vec3 uBg;
  uniform vec3 uLit;
  uniform vec3 uShade;
  uniform vec3 uAccent;
  uniform vec3 uLight;
  uniform float uRing;

  // Soft-edged round crater
  float crater(vec2 p, vec2 c, float rad) {
    return 1.0 - smoothstep(0.82, 1.0, length(p - c) / rad);
  }

  void main() {
    // The disc has radius 1 in this space
    vec2 p = (vUv * 2.0 - 1.0) * ${PAD.toFixed(2)};
    float r = length(p);
    float aa = fwidth(r) * 1.25;

    float disc = clamp((1.0 + aa - r) / aa, 0.0, 1.0);
    float ring = (1.0 - smoothstep(0.006, 0.006 + aa, abs(r - 1.2))) * uRing;
    if (max(disc, ring) < 0.01) discard;

    // Gentle shading as if the disc were a ball lit from the upper left
    vec3 n = vec3(p, sqrt(max(1.0 - r * r, 0.0)));
    float lit = smoothstep(-0.15, 0.95, dot(n, uLight));
    vec3 moon = mix(uShade, uLit, lit);

    // A few simple craters (center x, center y, radius)
    float cr = 0.0;
    cr += crater(p, vec2(-0.35, 0.30), 0.22);
    cr += crater(p, vec2(0.30, 0.45), 0.14);
    cr += crater(p, vec2(0.45, -0.10), 0.20);
    cr += crater(p, vec2(-0.15, -0.35), 0.28);
    cr += crater(p, vec2(0.05, 0.05), 0.10);
    cr += crater(p, vec2(-0.55, -0.05), 0.12);
    cr += crater(p, vec2(0.30, -0.55), 0.12);
    moon = mix(moon, uShade, clamp(cr, 0.0, 1.0) * 0.55);

    // Slightly darker edge
    moon *= mix(1.0, 0.92, smoothstep(0.85, 1.0, r));

    vec3 col = mix(uBg, uAccent, ring);
    col = mix(col, moon, disc);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

// Soft halo that starts exactly at the moon's edge (nothing over the moon itself)
function makeGlowTexture() {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;

  const g = c.getContext("2d");
  if (!g) return tex;

  const r = size / 2;
  const inner = r * (MOON_RADIUS / GLOW_RADIUS);
  const grad = g.createRadialGradient(r, r, inner, r, r, r);
  grad.addColorStop(0, "rgba(255,255,255,0.5)");
  grad.addColorStop(0.2, "rgba(255,255,255,0.16)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);

  // Clear the middle so the halo never covers the moon
  g.globalCompositeOperation = "destination-out";
  g.beginPath();
  g.arc(r, r, inner, 0, Math.PI * 2);
  g.fill();

  tex.needsUpdate = true;
  return tex;
}

// ---------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------

// Stops rendering completely while the hero is off screen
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

function CameraRig() {
  useFrame((state, delta) => {
    // Ease toward the real scroll position for a smooth, cinematic feel
    scroll.smooth = MathUtils.damp(scroll.smooth, scroll.progress, 3, delta);
    POSITIONS.getPoint(scroll.smooth, state.camera.position);
    TARGETS.getPoint(scroll.smooth, look);
    state.camera.lookAt(look);
  });

  return null;
}

// Background, fog and lights. Reads the site theme and fades between the looks.
function Atmosphere() {
  const ready = useRef(false);
  const bg = useRef<Color>(null);
  const fog = useRef<Fog>(null);
  const ambient = useRef<AmbientLight>(null);
  const hemi = useRef<HemisphereLight>(null);
  const key = useRef<DirectionalLight>(null);

  useFrame((_, delta) => {
    const target = document.documentElement.classList.contains("dark") ? 1 : 0;
    // First frame snaps to the right theme, later frames fade
    scroll.dark = ready.current
      ? MathUtils.damp(scroll.dark, target, 4, delta)
      : target;
    ready.current = true;
    const k = scroll.dark;

    bg.current?.lerpColors(DAY.sky, NIGHT.sky, k);

    if (fog.current) {
      fog.current.color.lerpColors(DAY.sky, NIGHT.sky, k);
      fog.current.near = MathUtils.lerp(14, 12, k);
      fog.current.far = MathUtils.lerp(56, 50, k);
    }
    if (ambient.current) {
      ambient.current.intensity = MathUtils.lerp(0.5, 0.3, k);
    }
    if (hemi.current) {
      hemi.current.color.lerpColors(DAY.hemiSky, NIGHT.hemiSky, k);
      hemi.current.groundColor.lerpColors(DAY.hemiGround, NIGHT.hemiGround, k);
      hemi.current.intensity = MathUtils.lerp(1.5, 1.1, k);
    }
    if (key.current) {
      key.current.color.lerpColors(DAY.key, NIGHT.key, k);
      key.current.intensity = MathUtils.lerp(3.4, 3.0, k);
    }
  });

  return (
    <>
      <color ref={bg} attach="background" args={["#07100D"]} />
      <fog ref={fog} attach="fog" args={["#07100D", 12, 50]} />
      <ambientLight ref={ambient} intensity={0.3} />
      <hemisphereLight ref={hemi} args={["#8fd6b8", "#0b1a14", 1.1]} />
      {/* Main light from the front-left, so dune slopes facing you are lit */}
      <directionalLight ref={key} position={[-12, 10, 7]} intensity={3} color="#c9e8dc" />
    </>
  );
}

// A flat disc locked to the camera: always a perfect circle, follows MOON_PATH
// using the same eased scroll value as the camera.
function Moon() {
  const group = useRef<Group>(null);
  const moonMat = useRef<ShaderMaterial>(null);
  const glowMat = useRef<MeshBasicMaterial>(null);

  // Safe: this component never renders on the server
  const { uniforms, glowTexture } = useMemo(
    () => ({
      glowTexture: makeGlowTexture(),
      uniforms: {
        uBg: { value: NIGHT.sky.clone() },
        uLit: { value: NIGHT.moonLit.clone() },
        uShade: { value: NIGHT.moonShade.clone() },
        uAccent: { value: NIGHT.moonRing.clone() },
        // Direction toward the light, in screen space: upper left, in front
        uLight: { value: new Vector3(-0.5, 0.55, 0.7).normalize() },
        uRing: { value: 0.55 }, // outline ring opacity (0 removes it)
      },
    }),
    [],
  );

  useEffect(
    () => () => glowTexture.dispose(),
    [glowTexture],
  );

  useFrame((state) => {
    const g = group.current;
    if (!g) return;

    MOON_PATH.getPoint(scroll.smooth, moonPoint);

    // Size of the screen in world units, at the moon's distance
    const fov = (state.camera as PerspectiveCamera).fov;
    const halfH = Math.tan(MathUtils.degToRad(fov / 2)) * MOON_DISTANCE;
    const unitsPerPx = (halfH * 2) / state.size.height;

    // Highest the moon's center may go: below the navbar, plus a small margin
    const topLimit =
      halfH - (HEADER_PX + 20) * unitsPerPx - MOON_RADIUS * RING_SCALE;
    // Squeeze the whole path down if needed, so the motion keeps its shape
    const lift = MathUtils.clamp(topLimit / MOON_PATH_TOP, 0.3, 1);

    // On narrow (portrait) screens, pull the path toward the center so the moon
    // never leaves the screen
    const aspect = Math.min(1, state.size.width / state.size.height);

    g.position
      .set(moonPoint.x * aspect, moonPoint.y * lift, -MOON_DISTANCE)
      .applyQuaternion(state.camera.quaternion)
      .add(state.camera.position);
    g.quaternion.copy(state.camera.quaternion); // always faces the camera

    const k = scroll.dark;
    const u = moonMat.current?.uniforms;
    if (u) {
      u.uBg.value.lerpColors(DAY.sky, NIGHT.sky, k);
      u.uLit.value.lerpColors(DAY.moonLit, NIGHT.moonLit, k);
      u.uShade.value.lerpColors(DAY.moonShade, NIGHT.moonShade, k);
      u.uAccent.value.lerpColors(DAY.moonRing, NIGHT.moonRing, k);
    }
    if (glowMat.current) {
      glowMat.current.color.lerpColors(DAY.glow, NIGHT.glow, k);
      glowMat.current.opacity = MathUtils.lerp(0.12, 0.55, k);
    }
  });

  return (
    <group ref={group}>
      {/* Moon: drawn first and ignores depth, so the dunes draw in front */}
      <mesh renderOrder={-1}>
        <planeGeometry args={[MOON_RADIUS * 2 * PAD, MOON_RADIUS * 2 * PAD]} />
        <shaderMaterial
          ref={moonMat}
          args={[
            {
              uniforms,
              vertexShader: MOON_VERT,
              fragmentShader: MOON_FRAG,
              depthTest: false,
              depthWrite: false,
            },
          ]}
        />
      </mesh>
      {/* Halo: depth-tested, so the dunes correctly cover it */}
      <mesh>
        <planeGeometry args={[GLOW_RADIUS * 2, GLOW_RADIUS * 2]} />
        <meshBasicMaterial
          ref={glowMat}
          map={glowTexture}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          fog={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}
function NightSky({ count }: { count: number }) {
  const group = useRef<Group>(null);

  // Stars only show in dark mode
  useFrame(() => {
    if (group.current) group.current.visible = scroll.dark > 0.5;
  });

  return (
    <group ref={group}>
      <Stars radius={80} depth={40} count={count} factor={4} fade />
    </group>
  );
}

function Terrain() {
  const material = useRef<MeshStandardMaterial>(null);

  // Safe: this component never renders on the server
  const geometry = useMemo(() => {
    const segments = window.innerWidth < 768 ? 64 : 100;
    const geo = new PlaneGeometry(90, 90, segments, segments);
    const pos = geo.attributes.position;

    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      // Keep the area in the middle flat, dunes further out
      const flat = MathUtils.smoothstep(Math.hypot(x, y), 4, 14);
      // Sharp-crested ridges (like real dunes) plus softer waves
      const ridge =
        (1 - Math.abs(Math.sin(x * 0.22 + y * 0.07 + Math.sin(y * 0.15) * 1.5))) * 1.8;
      const h =
        ridge -
        1.2 +
        Math.sin(y * 0.3 - x * 0.1) * 0.35 +
        Math.sin(x * 0.09 + y * 0.07) * 0.8;
      pos.setZ(i, h * flat); // local z becomes height after the rotation below
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  useFrame(() => {
    material.current?.color.lerpColors(DAY.terrain, NIGHT.terrain, scroll.dark);
  });

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2, 0, 0]}>
      <meshStandardMaterial ref={material} color="#3f6f59" roughness={1} />
    </mesh>
  );
}

export default function JourneyScene() {
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
  const starCount = isMobile ? 800 : 2000;
  const dustCount = isMobile ? 40 : 90;

  return (
    <Canvas
      camera={{ position: [0, 3.2, 16], fov: 55, near: 0.1, far: 120 }}
      dpr={[1, 1.25]}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      style={{ width: "100%", height: "100%" }}
    >
      <Atmosphere />
      <NightSky count={starCount} />

      {/* Drifting dust */}
      <Sparkles
        count={dustCount}
        scale={[24, 6, 24]}
        position={[0, 3, 0]}
        size={3}
        speed={0.25}
        opacity={0.6}
        color="#C9A24B"
      />

      <Terrain />
      {/* CameraRig must come before Moon: it updates scroll.smooth that Moon reads */}
      <CameraRig />
      <Moon />
      <FrameController />
    </Canvas>
  );
}