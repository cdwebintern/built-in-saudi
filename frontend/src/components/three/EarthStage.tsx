"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scroll } from "./scrollState";
import Backdrop from "@/components/cinema/Backdrop";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Keeps three.js out of the initial bundle
const EarthScene = dynamic(() => import("./EarthScene"), {
  ssr: false,
  loading: () => null,
});

export default function EarthStage() {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = ref.current;
      if (!stage) return;

      // The opening shot is the model's; from the first log on, the copy is the
      // subject. So the scene dims back to a texture once the hero is behind us
      // instead of competing with the text for attention.
      const dim = (p: number) => {
        const t = Math.min(Math.max((p - 0.06) / 0.11, 0), 1);
        return 1 - 0.55 * (t * t * (3 - 2 * t));
      };

      const paint = (p: number) => {
        stage.style.setProperty("--cine-p", p.toFixed(4));
        stage.style.setProperty("--cine-dim", dim(p).toFixed(3));
      };

      // One progress value drives the camera, the morph and the CSS landscape.
      // It spans the whole page, so scrolling is the scene's only clock.
      const trigger = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => {
          scroll.progress = self.progress;
          paint(self.progress);
        },
        onRefresh: (self) => {
          scroll.progress = self.progress;
          paint(self.progress);
        },
      });

      // The stage is a page background, not a hero effect: it stays alive under
      // every section until the first one that paints its own full-bleed scene.
      const cover = document.querySelector<HTMLElement>("[data-scene-cover]");

      // Derived from the scroll position on every tick rather than from a
      // trigger's toggle events, so jumping back up always restores the scene.
      const syncStage = () => {
        const end = cover ? cover.offsetTop : Number.POSITIVE_INFINITY;
        const active = window.scrollY < end;
        if (active === scroll.active) return;
        scroll.active = active;
        stage.style.visibility = active ? "visible" : "hidden";
        scroll.onActive?.(active);
      };

      syncStage();
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: syncStage,
        onRefresh: syncStage,
      });

      return () => trigger.kill();
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      aria-hidden
      data-earth-stage
      className="pointer-events-none fixed inset-0 z-0 bg-background"
    >
      <Backdrop />
      {/* Model and its glow share one focus level, so the backdrop stays put
          while the 3D recedes under the logs. */}
      <div className="cine-focus">
        <div className="cine-glow" />
        <div className="absolute inset-0">
          <EarthScene />
        </div>
      </div>
      {/* Text tint: full-width wash on small screens, left fade on desktop */}
      <div className="absolute inset-0 bg-background/20 lg:bg-transparent lg:bg-linear-to-r lg:from-background/60 lg:via-background/15 lg:to-transparent" />
    </div>
  );
}
