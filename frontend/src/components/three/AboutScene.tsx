"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  MathUtils,
  SRGBColorSpace,
  type Group,
  type MeshBasicMaterial,
  type MeshStandardMaterial,
} from "three";

// ---------------------------------------------------------------------------
// Look of the about scene in each theme.
// A faceted sandstone monument rises in stacked slabs, with a gold ring and a
// small floating gem. Same palette as the desert journey on the home page.
// ---------------------------------------------------------------------------
const NIGHT = {
  stone: new Color("#2f5545"),
  stoneTop: new Color("#456f5b"),
  gold: new Color("#E8C77A"),
  glow: new Color("#3DDC97"),
};
const DAY = {
  stone: new Color("#c2a56d"),
  stoneTop: new Color("#dcc38e"),
  gold: new Color("#A8822E"),
  glow: new Color("#14A35E"),
};

// Stacked slabs: w = footprint, h = height, y = center height, rot = yaw,
// tone = how much the slab is lifted toward the highlight color.
const BLOCKS = [
  { w: 3.6, h: 0.45, y: -1.75, rot: 0.1, tone: 0.55 },
  { w: 3.05, h: 0.42, y: -1.3, rot: -0.16, tone: 0.68 },
  { w: 2.5, h: 0.4, y: -0.88, rot: 0.24, tone: 0.8 },
  { w: 2.0, h: 0.38, y: -0.48, rot: -0.3, tone: 0.92 },
  { w: 1.55, h: 0.36, y: -0.1, rot: 0.38, tone: 1.02 },
  { w: 1.15, h: 0.34, y: 0.26, rot: -0.45, tone: 1.1 },
  { w: 0.8, h: 0.32, y: 0.6, rot: 0.55, tone: 1.16 },
  { w: 0.5, h: 0.3, y: 0.92, rot: -0.62, tone: 1.22 },
];

// Soft round glow used under the monument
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
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, "rgba(255,255,255,0.55)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.16)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, size, size);

  tex.needsUpdate = true;
  return tex;
}

function Monument() {
  const group = useRef<Group>(null);
  const ring = useRef<Group>(null);
  const gem = useRef<Group>(null);
  const stoneMats = useRef<(MeshStandardMaterial | null)[]>([]);
  const gemMat = useRef<MeshStandardMaterial>(null);
  const ringMat = useRef<MeshBasicMaterial>(null);
  const glowMat = useRef<MeshBasicMaterial>(null);
  const dark = useRef(0);
  const mouse = useRef({ x: 0, y: 0 });

  // Safe: this component never renders on the server
  const glowTexture = useMemo(() => makeGlowTexture(), []);
  // Pre-mixed slab colors, so the frame loop allocates nothing
  const slabColors = useMemo(
    () =>
      BLOCKS.map((b) => ({
        day: DAY.stone.clone().lerp(DAY.stoneTop, b.tone),
        night: NIGHT.stone.clone().lerp(NIGHT.stoneTop, b.tone),
      })),
    [],
  );
  const reduceMotion = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  useEffect(() => () => glowTexture.dispose(), [glowTexture]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const k = dark.current;
    const target = document.documentElement.classList.contains("dark") ? 1 : 0;
    dark.current = MathUtils.damp(k, target, 4, delta);

    const t = state.clock.elapsedTime;

    const g = group.current;
    if (g) {
      g.rotation.y = reduceMotion ? 0.35 : t * 0.16 + 0.35;
      g.position.y = reduceMotion ? 0 : Math.sin(t * 0.7) * 0.07;
    }
    if (ring.current) {
      ring.current.rotation.z = reduceMotion ? 0 : t * -0.28;
    }
    if (gem.current) {
      gem.current.rotation.y = reduceMotion ? 0 : t * 0.5;
      gem.current.position.y = 1.8 + (reduceMotion ? 0 : Math.sin(t * 1.1) * 0.08);
    }

    // Fade every material between the day and night palettes
    const k2 = dark.current;
    stoneMats.current.forEach((m, i) => {
      const colors = slabColors[i];
      if (!m || !colors) return;
      m.color.lerpColors(colors.day, colors.night, k2);
    });
    if (gemMat.current) {
      gemMat.current.color.lerpColors(DAY.gold, NIGHT.gold, k2);
      gemMat.current.emissive.lerpColors(DAY.glow, NIGHT.glow, k2);
    }
    if (ringMat.current) {
      ringMat.current.color.lerpColors(DAY.gold, NIGHT.gold, k2);
      ringMat.current.opacity = MathUtils.lerp(0.7, 0.95, k2);
    }
    if (glowMat.current) {
      glowMat.current.color.lerpColors(DAY.glow, NIGHT.glow, k2);
      glowMat.current.opacity = MathUtils.lerp(0.16, 0.3, k2);
    }

    if (reduceMotion) return;

    // Gentle camera parallax toward the pointer
    state.camera.position.x = MathUtils.damp(
      state.camera.position.x,
      mouse.current.x * 0.7,
      2,
      delta,
    );
    state.camera.position.y = MathUtils.damp(
      state.camera.position.y,
      0.7 - mouse.current.y * 0.35,
      2,
      delta,
    );
    state.camera.lookAt(0, 0.1, 0);
  });

  return (
    <group ref={group}>
      {/* Sandstone slabs */}
      {BLOCKS.map((b, i) => (
        <mesh key={i} position={[0, b.y, 0]} rotation={[0, b.rot, 0]}>
          <boxGeometry args={[b.w, b.h, b.w * 0.86]} />
          <meshStandardMaterial
            ref={(m) => {
              stoneMats.current[i] = m;
            }}
            color="#3f6f59"
            roughness={0.85}
            metalness={0.08}
            flatShading
          />
        </mesh>
      ))}

      {/* Floating gem above the stack */}
      <group ref={gem} position={[0, 1.8, 0]}>
        <mesh>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial
            ref={gemMat}
            color="#E8C77A"
            emissive="#3DDC97"
            emissiveIntensity={0.5}
            metalness={0.5}
            roughness={0.25}
            flatShading
          />
        </mesh>

        {/* Gold orbit ring */}
        <group ref={ring} rotation={[Math.PI / 2.4, 0, 0]}>
          <mesh>
            <torusGeometry args={[2.05, 0.018, 8, 140]} />
            <meshBasicMaterial
              ref={ringMat}
              color="#C9A24B"
              transparent
              opacity={0.9}
              toneMapped={false}
              depthWrite={false}
            />
          </mesh>
        </group>
      </group>

      {/* Glow on the ground */}
      <mesh position={[0, -2.15, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9, 9]} />
        <meshBasicMaterial
          ref={glowMat}
          map={glowTexture}
          transparent
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

export default function AboutScene() {
  const host = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(true);

  // Stop rendering while the scene is scrolled out of view
  useEffect(() => {
    const el = host.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => setActive(entry.isIntersecting),
      { rootMargin: "100px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  return (
    <div ref={host} className="h-full w-full">
      <Canvas
        frameloop={active ? "always" : "never"}
        camera={{ position: [0, 0.7, 8.5], fov: 42, near: 0.1, far: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.55} />
        {/* Key light from the front-left, so slab faces toward you are lit */}
        <directionalLight position={[-5, 7, 6]} intensity={2.6} color="#ffe9b8" />
        <pointLight position={[0, -1.4, 3]} intensity={4} color="#C9A24B" />

        <Sparkles
          count={isMobile ? 30 : 70}
          scale={[13, 8, 9]}
          position={[0, 0.5, 0]}
          size={2.6}
          speed={0.2}
          opacity={0.5}
          color="#C9A24B"
        />

        <Monument />
      </Canvas>
    </div>
  );
}
