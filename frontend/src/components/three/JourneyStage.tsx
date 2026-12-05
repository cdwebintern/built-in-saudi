"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scroll } from "./scrollState";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Keeps three.js out of the initial bundle
const JourneyScene = dynamic(() => import("./JourneyScene"), {
  ssr: false,
  loading: () => null,
});

export default function JourneyStage() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = ref.current;
      const section = stage?.closest("section");
      if (!stage || !section) return;

      // Journey progress: 0 at the start of the hero, 1 at the end of its last scene
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          scroll.progress = self.progress;
        },
      });

      // Fade the whole scene out while the next section slides up over it
      ScrollTrigger.create({
        trigger: section,
        start: "bottom bottom",
        end: "bottom top",
        onUpdate: (self) => {
          stage.style.opacity = String(Math.max(0, 1 - self.progress * 1.25));
        },
        onLeaveBack: () => {
          stage.style.opacity = "1";
        },
      });

      // Render only while the hero is on screen
      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => {
          scroll.active = self.isActive;
          stage.style.visibility = self.isActive ? "visible" : "hidden";
          scroll.onActive?.(self.isActive);
        },
      });
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 bg-background"
    >
      <div className="absolute inset-0">
        <JourneyScene />
      </div>
      {/* Light tint for text readability: even on mobile, left-side fade on desktop */}
      <div className="absolute inset-0 bg-background/30 lg:bg-transparent lg:bg-gradient-to-r lg:from-background/60 lg:via-background/10 lg:to-transparent" />
    </div>
  );
}