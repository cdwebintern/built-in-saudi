"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Backdrop from "@/components/cinema/Backdrop";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Keeps three.js out of the initial bundle
const AboutScene = dynamic(() => import("./AboutScene"), {
  ssr: false,
  loading: () => null,
});

// Page-wide backdrop for the about route, matching the home stage: the dusk
// landscape stays fixed while the monument floats over it and the scroll
// position scrubs the CSS parallax.
export default function AboutStage() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = ref.current;
      if (!stage) return;

      const setProgress = (progress: number) => {
        stage.style.setProperty("--cine-p", progress.toFixed(4));
      };

      const trigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => setProgress(self.progress),
        onRefresh: (self) => setProgress(self.progress),
      });

      return () => trigger.kill();
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-0 bg-background"
    >
      <Backdrop />
      <div className="absolute inset-0">
        <AboutScene />
      </div>
      {/* Text tint: full-width wash on small screens, left fade on desktop */}
      <div className="absolute inset-0 bg-background/25 lg:bg-transparent lg:bg-linear-to-r lg:from-background/60 lg:via-background/15 lg:to-transparent" />
    </div>
  );
}
