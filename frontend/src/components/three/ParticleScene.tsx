"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Points, PointMaterial } from "@react-three/drei";
import { Color, MathUtils, type Group, type PointsMaterial } from "three";

const DARK_COLOR = new Color("#3DDC97"); // dark theme `glow`
const LIGHT_COLOR = new Color("#035772"); // light theme `primary`

// Seeded random: same result every render (keeps the React compiler lint happy)
function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Field size is based on the screen shape, so it always covers the full width.
// The extra margin hides the edges when the camera moves with the mouse.
function buildField(aspect: number, isMobile: boolean) {
  const height = 13;
  const width = height * aspect + 4;
  const depth = 8;

  const density = isMobile ? 8 : 16; // particles per unit of area
  const count = Math.min(Math.round(width * height * density), 6000);

  const rand = mulberry32(7);
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (rand() - 0.5) * width;
    positions[i * 3 + 1] = (rand() - 0.5) * height;
    positions[i * 3 + 2] = (rand() - 0.5) * depth;
  }
  return positions;
}

function Particles() {
  const group = useRef<Group>(null);
  const material = useRef<PointsMaterial>(null);
  const mouse = useRef({ x: 0, y: 0 });

  // Screen shape, rounded so the field isn't rebuilt on every tiny resize
  const aspect = useThree((s) => Math.round((s.size.width / s.size.height) * 4) / 4);

  // Safe: this component never renders on the server
  const positions = useMemo(
    () => buildField(aspect, window.innerWidth < 768),
    [aspect],
  );
  const reduceMotion = useMemo(
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  );

  // Track the mouse on the window (the canvas ignores pointer events)
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    const m = material.current;
    if (!g || !m) return;

    // Switch color with the theme
    const isDark = document.documentElement.classList.contains("dark");
    m.color.lerp(isDark ? DARK_COLOR : LIGHT_COLOR, 1 - Math.exp(-delta * 6));

    if (reduceMotion) return;

    // Slow drift
    const t = state.clock.elapsedTime;
    g.rotation.y = Math.sin(t * 0.08) * 0.1;
    g.position.y = Math.sin(t * 0.2) * 0.15;

    // Camera parallax toward the mouse
    state.camera.position.x = MathUtils.damp(
      state.camera.position.x,
      mouse.current.x * 0.5,
      2,
      delta,
    );
    state.camera.position.y = MathUtils.damp(
      state.camera.position.y,
      -mouse.current.y * 0.3,
      2,
      delta,
    );
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={group}>
      <Points positions={positions} stride={3}>
        <PointMaterial
          ref={material}
          transparent
          color="#3DDC97"
          size={0.03}
          sizeAttenuation
          depthWrite={false}
          opacity={0.7}
        />
      </Points>
    </group>
  );
}

export default function ParticleScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5], fov: 60 }}
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: true }}
      style={{ width: "100%", height: "100%" }}
    >
      <Particles />
    </Canvas>
  );
}