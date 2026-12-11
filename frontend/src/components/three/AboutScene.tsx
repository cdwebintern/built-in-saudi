"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Sparkles } from "@react-three/drei";
import {
  AdditiveBlending,
  CanvasTexture,
  Color,
  MathUtils,
  QuadraticBezierCurve3,
  SRGBColorSpace,
  Vector3,
  type Group,
  type MeshBasicMaterial,
  type PointsMaterial,
} from "three";

// ---------------------------------------------------------------------------
// The about scene: the desk network itself.
// The home page opens on a planet that folds into the Kingdom and rises into a
// tower. The about page needs its own object, so its backdrop is the working
// network: a wireframe globe with one marker per country desk, thin trade
// routes arcing off the surface and three gold orbit rings turning against it.
// Same palette as the rest of the site, same slow drift.
// ---------------------------------------------------------------------------
const DAY = {
  line: new Color("#035772"),
  node: new Color("#B8861B"),
  route: new Color("#057B9F"),
  glow: new Color("#057B9F"),
};
const NIGHT = {
  line: new Color("#3DDC97"),
  node: new Color("#E8C77A"),
  route: new Color("#3DDC97"),
  glow: new Color("#3DDC97"),
};

const RADIUS = 2;
// One marker per country desk.
const DESKS = 19;
// Every route joins a desk to the desk seven places around the globe, which
// spreads the arcs evenly instead of clustering them into one belt.
const ROUTE_STEP = 7;
const ROUTES = 8;

// Even coverage of a sphere: the golden-angle spiral, so the markers never
// bunch at a pole however many desks the company opens.
function deskPoints(count: number, radius: number) {
  const points: Vector3[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const ring = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    points.push(
      new Vector3(
        Math.cos(theta) * ring * radius,
        y * radius,
        Math.sin(theta) * ring * radius,
      ),
    );
  }

  return points;
}

// A route lifts off the surface at its midpoint, so the arcs read as traffic
// between desks rather than as chords cut through the globe.
function routeCurve(from: Vector3, to: Vector3, radius: number) {
  const mid = from.clone().add(to).multiplyScalar(0.5);
  if (mid.lengthSq() < 0.01) mid.set(0, 1, 0);
  mid.normalize().multiplyScalar(radius * 1.28);
  return new QuadraticBezierCurve3(from, mid, to.clone());
}

// Soft round glow used under the network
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

function Network() {
  const group = useRef<Group>(null);
  const ringGroups = useRef<(Group | null)[]>([]);
  const ringMats = useRef<(MeshBasicMaterial | null)[]>([]);
  const routeMats = useRef<(MeshBasicMaterial | null)[]>([]);
  const lineMat = useRef<MeshBasicMaterial>(null);
  const shellMat = useRef<MeshBasicMaterial>(null);
  const glowMat = useRef<MeshBasicMaterial>(null);
  const nodeMat = useRef<PointsMaterial>(null);
  const dark = useRef(0);
  const mouse = useRef({ x: 0, y: 0 });
  const progress = useRef(0);
  const spin = useRef(0);

  // Safe: this component never renders on the server
  const glowTexture = useMemo(() => makeGlowTexture(), []);
  const points = useMemo(() => deskPoints(DESKS, RADIUS), []);
  const nodePositions = useMemo(() => {
    const arr = new Float32Array(DESKS * 3);
    points.forEach((p, i) => {
      arr[i * 3] = p.x;
      arr[i * 3 + 1] = p.y;
      arr[i * 3 + 2] = p.z;
    });
    return arr;
  }, [points]);
  const routes = useMemo(
    () =>
      Array.from({ length: ROUTES }, (_, i) =>
        routeCurve(points[i], points[(i + ROUTE_STEP) % DESKS], RADIUS),
      ),
    [points],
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

  // Page progress, so scrolling turns the network instead of leaving it to
  // idle spin alone. rAF-throttled: this rides the same frames as Lenis.
  useEffect(() => {
    let frame = 0;

    const read = () => {
      frame = 0;
      const max =
        document.documentElement.scrollHeight - window.innerHeight;
      progress.current =
        max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  useFrame((state, delta) => {
    const target = document.documentElement.classList.contains("dark") ? 1 : 0;
    dark.current = MathUtils.damp(dark.current, target, 4, delta);

    const k = dark.current;
    const t = state.clock.elapsedTime;

    spin.current = MathUtils.damp(spin.current, progress.current * 1.7, 4, delta);

    const g = group.current;
    if (g) {
      g.rotation.y = (reduceMotion ? 0.45 : t * 0.11) + spin.current;
      g.rotation.x = MathUtils.lerp(0.18, 0.3, k);
      g.position.y = reduceMotion ? 0 : Math.sin(t * 0.55) * 0.08;

      // The copy owns the left column, so the network keeps to the right and
      // shrinks into the free space above the text on phones.
      const aspect = state.size.width / state.size.height;
      const narrow = aspect < 0.9;
      g.position.x = MathUtils.damp(g.position.x, narrow ? 0 : 1.2, 3, delta);
      g.scale.setScalar(MathUtils.damp(g.scale.x, narrow ? 0.72 : 1, 3, delta));
    }

    ringGroups.current.forEach((ring, i) => {
      if (!ring) return;
      ring.rotation.z = reduceMotion ? i : t * (i % 2 === 0 ? 0.14 : -0.18) + i;
    });

    // Fade every material between the day and night palettes
    if (lineMat.current) {
      lineMat.current.color.lerpColors(DAY.line, NIGHT.line, k);
      lineMat.current.opacity = MathUtils.lerp(0.3, 0.42, k);
    }
    if (nodeMat.current) {
      nodeMat.current.color.lerpColors(DAY.node, NIGHT.node, k);
      nodeMat.current.opacity =
        MathUtils.lerp(0.85, 1, k) * (reduceMotion ? 1 : 0.82 + 0.18 * Math.sin(t * 1.8));
    }
    routeMats.current.forEach((m) => {
      if (!m) return;
      m.color.lerpColors(DAY.route, NIGHT.route, k);
      m.opacity = MathUtils.lerp(0.22, 0.4, k);
    });
    ringMats.current.forEach((m) => {
      if (!m) return;
      m.color.lerpColors(DAY.node, NIGHT.node, k);
      m.opacity = MathUtils.lerp(0.35, 0.6, k);
    });
    if (shellMat.current) {
      shellMat.current.color.lerpColors(DAY.glow, NIGHT.glow, k);
      shellMat.current.opacity = MathUtils.lerp(0.05, 0.12, k);
    }
    if (glowMat.current) {
      glowMat.current.color.lerpColors(DAY.glow, NIGHT.glow, k);
      glowMat.current.opacity = MathUtils.lerp(0.14, 0.28, k);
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
      {/* The globe itself, drawn only where the geodesic edges are */}
      <mesh>
        <icosahedronGeometry args={[RADIUS, 2]} />
        <meshBasicMaterial
          ref={lineMat}
          color="#3DDC97"
          wireframe
          transparent
          opacity={0.35}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Interior wash, so the sphere has volume rather than reading as mesh */}
      <mesh scale={0.86}>
        <sphereGeometry args={[RADIUS, 24, 24]} />
        <meshBasicMaterial
          ref={shellMat}
          color="#3DDC97"
          transparent
          opacity={0.1}
          blending={AdditiveBlending}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>

      {/* Trade routes between desks */}
      {routes.map((curve, i) => (
        <mesh key={i}>
          <tubeGeometry args={[curve, 32, 0.008, 4, false]} />
          <meshBasicMaterial
            ref={(m) => {
              routeMats.current[i] = m;
            }}
            color="#3DDC97"
            transparent
            opacity={0.35}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* One marker per country desk */}
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          ref={nodeMat}
          color="#E8C77A"
          size={0.13}
          sizeAttenuation
          transparent
          opacity={1}
          depthWrite={false}
          toneMapped={false}
        />
      </points>

      {/* Orbit rings: the network's bearings */}
      {[
        { radius: 2.45, tilt: [Math.PI / 2.6, 0, 0.35] },
        { radius: 2.75, tilt: [Math.PI / 2.15, 0.45, 0] },
        { radius: 3.05, tilt: [Math.PI / 1.85, 0, 0.95] },
      ].map((ring, i) => (
        <group
          key={ring.radius}
          ref={(el) => {
            ringGroups.current[i] = el;
          }}
          rotation={ring.tilt as [number, number, number]}
        >
          <mesh>
            <torusGeometry args={[ring.radius, 0.009, 6, 180]} />
            <meshBasicMaterial
              ref={(m) => {
                ringMats.current[i] = m;
              }}
              color="#C9A24B"
              transparent
              opacity={0.5}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* Glow on the ground */}
      <mesh position={[0, -2.7, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 10]} />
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
        camera={{ position: [0, 0.7, 8.8], fov: 42, near: 0.1, far: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.6} />
        <directionalLight position={[-5, 7, 6]} intensity={1.6} color="#ffe9b8" />

        <Sparkles
          count={isMobile ? 30 : 70}
          scale={[13, 8, 9]}
          position={[0, 0.5, 0]}
          size={2.6}
          speed={0.2}
          opacity={0.5}
          color="#C9A24B"
        />

        <Network />
      </Canvas>
    </div>
  );
}
