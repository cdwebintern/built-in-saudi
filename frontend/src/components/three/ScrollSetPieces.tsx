"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  AdditiveBlending,
  DoubleSide,
  MathUtils,
  Group,
  Mesh,
  MeshBasicMaterial,
} from "three";
import { scroll } from "./scrollState";
import { SAUDI_CITIES, toMap } from "./saudiGeo";

// Light pillars over the main cities: they rise out of the map as the story
// reaches the market chapters and dissolve before the closing shot.
function CityBeams() {
  const group = useRef<Group>(null);

  const cities = useMemo(
    () =>
      SAUDI_CITIES.map((city, i) => ({
        position: toMap(city.lon, city.lat, 0.32),
        delay: i * 0.045,
        height: 0.55 + i * 0.14,
      })),
    [],
  );

  useFrame(() => {
    const g = group.current;
    if (!g) return;
    const p = scroll.smooth;
    const fade = 1 - MathUtils.smoothstep(p, 0.9, 1);

    g.children.forEach((child, i) => {
      const { delay, height } = cities[i];
      const rise =
        MathUtils.smoothstep(p, 0.26 + delay, 0.48 + delay) * height * fade;
      const mesh = child as Mesh;
      mesh.scale.y = Math.max(rise, 0.0001);
      // Geometry is unit-tall and centred, so lift it by half its height
      mesh.position.y = 0.1 + rise / 2;
      (mesh.material as MeshBasicMaterial).opacity =
        rise > 0.002 ? 0.4 : 0;
    });
  });

  return (
    <group ref={group}>
      {cities.map(({ position }, i) => (
        <mesh key={i} position={[position[0], 0.1, position[2]]}>
          <cylinderGeometry args={[0.006, 0.014, 1, 6, 1, true]} />
          <meshBasicMaterial
            color="#E8C77A"
            transparent
            opacity={0}
            blending={AdditiveBlending}
            depthWrite={false}
            side={DoubleSide}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}


// Everything here is scrubbed by scroll position rather than by a timeline
// that plays on its own, so the scene never drifts away from the page.
export default function ScrollSetPieces() {
  return (
    <group>
      <CityBeams />
    </group>
  );
}