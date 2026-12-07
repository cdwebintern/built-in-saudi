"use client";

import dynamic from "next/dynamic";

// Keeps three.js out of the initial bundle
const AboutScene = dynamic(() => import("./AboutScene"), {
  ssr: false,
  loading: () => null,
});

export default function AboutStage() {
  return (
    <div aria-hidden className="absolute inset-0 z-0 overflow-hidden bg-background">
      <AboutScene />
      {/* Light tint so the hero text stays readable over the scene */}
      <div className="absolute inset-0 bg-background/25 lg:bg-transparent lg:bg-gradient-to-r lg:from-background/70 lg:via-background/10 lg:to-transparent" />
      {/* Melt into the content below */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
}
