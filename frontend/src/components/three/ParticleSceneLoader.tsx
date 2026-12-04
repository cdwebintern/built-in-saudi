"use client";

import dynamic from "next/dynamic";

const ParticleScene = dynamic(() => import("./ParticleScene"), {
  ssr: false,
  loading: () => null,
});

export default function ParticleSceneLoader() {
  return <ParticleScene />;
}