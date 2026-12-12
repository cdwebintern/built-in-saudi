"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Backdrop from "@/components/cinema/Backdrop";
import { useIsMobile } from "@/hooks/useIsMobile";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Keeps three.js out of the initial bundle
// Desktop only. On phones the scene is never rendered, so its chunk is never
// requested; the still CSS globe below takes its place.
const AboutScene = dynamic(() => import("./AboutScene"), { ssr: false });

// Page-wide backdrop for the about route, matching the home stage: the dusk
// landscape stays fixed while the monument floats over it and the scroll
// position scrubs the CSS parallax.
export default function AboutStage() {
  const ref = useRef<HTMLDivElement>(null);
  // On phones the network is drawn as a still CSS globe instead: only the home
  // page's Earth globe is allowed to mount a WebGL scene on small screens.
  const isMobile = useIsMobile();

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
      {isMobile === false && (
        <div className="absolute inset-0">
          <AboutScene />
        </div>
      )}
      {isMobile === true && (
        <div className="about-static-globe">
          <span className="about-static-globe__sphere" />
          <span className="about-static-globe__ring about-static-globe__ring--a" />
          <span className="about-static-globe__ring about-static-globe__ring--b" />
          <span className="about-static-globe__ring about-static-globe__ring--c" />
        </div>
      )}
      {/* Text tint: full-width wash on small screens, left fade on desktop */}
      <div className="absolute inset-0 bg-background/25 lg:bg-transparent lg:bg-linear-to-r lg:from-background/60 lg:via-background/15 lg:to-transparent" />
    </div>
  );
}
