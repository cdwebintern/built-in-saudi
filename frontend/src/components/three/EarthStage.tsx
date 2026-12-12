"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { scroll } from "./scrollState";
import Backdrop from "@/components/cinema/Backdrop";
import { useIsMobile } from "@/hooks/useIsMobile";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Keeps three.js out of the initial bundle, and off phones entirely unless the
// device is wide enough to mount the scene.
const EarthScene = dynamic(() => import("./EarthScene"), {
  ssr: false,
  loading: () => null,
});

export default function EarthStage() {
  const ref = useRef<HTMLDivElement>(null);
  const globeRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  useGSAP(
    () => {
      const stage = ref.current;
      if (!stage) return;

      // The opening shot is the model's; from the first log on, the copy is the
      // subject. So the scene dims back to a texture once the hero is behind us
      // instead of competing with the text for attention.
      const dim = (p: number) => {
        const t = Math.min(Math.max((p - 0.3) / 0.6, 0), 1);
        return 1 - 0.55 * (t * t * (3 - 2 * t));
      };

      // The hero is a title card: the globe holds one pose for as long as it is
      // on screen. Where it ends is measured in pixels rather than progress, so
      // the hold covers exactly the hero whatever the page height is.
      const hero = document.querySelector<HTMLElement>("[data-hero]");
      let heroEnd = 0;
      const measureHero = () => {
        // Rect + scrollY, not offsetTop: the hero's offset parent is not the
        // document, so offsetTop is relative to the main element.
        heroEnd = hero
          ? Math.max(
              1,
              hero.getBoundingClientRect().bottom + window.scrollY,
            )
          : Math.max(1, window.innerHeight);
      };

      // 0 for the first 40% of the hero, then 0-1 over the lift-off into the
      // Kingdom, which is finished as the hero leaves the frame. Absolute: the
      // same scroll offset always yields the same value, up or down, fast or
      // slow, so returning to the top always lands on the opening pose with no
      // crossing left-to-right on the way in.
      //
      // The ramp covers the hero and a little past it (~1.25 viewports of
      // scrolling) instead of a short 300px band, which made the globe snap
      // into the map within a single wheel flick. It runs through a quintic
      // smootherstep, so the transformation accelerates out of the hold and
      // settles into the finished map with zero velocity at both ends.
      const opening = () => {
        const hold = heroEnd * 0.2;
        const span = Math.max(1, heroEnd * 1.05);
        const t = Math.min(1, Math.max(0, (window.scrollY - hold) / span));
        return t * t * t * (t * (t * 6 - 15) + 10);
      };

      const paint = (p: number) => {
        const o = opening();
        scroll.opening = o;
        stage.style.setProperty("--cine-p", p.toFixed(4));
        stage.style.setProperty("--cine-dim", dim(o).toFixed(3));
      };

      measureHero();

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
          measureHero();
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
      const stageSync = ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: syncStage,
        onRefresh: syncStage,
      });

      // The page is measured before fonts, lazy chunks and the responsive arc
      // have finished settling. Refresh once those land, so no trigger keeps a
      // stale end position. Height-only resizes are the mobile address bar
      // showing/hiding, and must be ignored: re-measuring there is what makes
      // animations start and end in the wrong place mid-scroll.
      let lastWidth = window.innerWidth;
      let resizeTimer = 0;
      const refresh = () => ScrollTrigger.refresh();
      const onResize = () => {
        if (window.innerWidth === lastWidth) return;
        lastWidth = window.innerWidth;
        window.clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(refresh, 200);
      };

      window.addEventListener("load", refresh);
      window.addEventListener("resize", onResize);
      document.fonts?.ready.then(refresh).catch(() => {});

      return () => {
        trigger.kill();
        stageSync.kill();
        window.clearTimeout(resizeTimer);
        window.removeEventListener("load", refresh);
        window.removeEventListener("resize", onResize);
      };
    },
    { scope: ref },
  );

  // Phones: the globe is the only 3D on the page. Spread and exit share one
  // scroll progress over 1.25 viewports: 0–0.6 spreads, 0.6–1 fades out with
  // a slight scale-down. Every value below is a pure function of the current
  // scroll position (never a `+=` or a lerp from the previous frame), so
  // scrolling back up replays the same frames in reverse with no snap.
  // Styles are written straight to the wrapper, so scrolling never causes a
  // React render.
  useEffect(() => {
    if (isMobile !== true) return;
    const globe = globeRef.current;
    if (!globe) return;

    let frame = 0;
    let viewport = window.innerHeight || 1;
    let width = window.innerWidth;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Browser toolbars change the viewport height by 60-120px without a real
    // resize. Re-reading that mid-scroll would shift the whole exit animation,
    // so only an orientation/width change (or a genuinely large resize) counts.
    const remeasure = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight || 1;
      if (nextWidth !== width) {
        width = nextWidth;
        viewport = nextHeight;
      } else if (Math.abs(nextHeight - viewport) > 160) {
        viewport = nextHeight;
      }
    };

    const update = () => {
      frame = 0;
      remeasure();

      // 0 at the top of the hero, 1 after 1.25 stable viewports of scrolling.
      // The distance is long enough that the spread still responds while the
      // first section scrolls past; it used to complete inside one viewport,
      // which read as the globe freezing after the first flick.
      const progress = Math.min(
        1,
        Math.max(0, window.scrollY / (viewport * 1.25)),
      );

      // The scene reads this to spread the points; it is absolute, so the same
      // scroll offset always yields the same spread, up or down.
      scroll.local = progress;

      // Exit phase: the spread finishes at 60%, then the globe fades and
      // shrinks over the last 40%. easeInOutCubic keeps both ends soft and
      // reversible; reduced motion keeps the size but still fades on scroll.
      const exit = Math.min(1, Math.max(0, (progress - 0.6) / 0.4));
      const eased = exit * exit * (3 - 2 * exit);
      const scale = reduce ? 1 : 1 - eased * 0.18;

      globe.style.opacity = (1 - eased).toFixed(3);
      globe.style.transform = `scale(${scale.toFixed(4)})`;

      // Past the opening the globe is fully gone: stop the render loop until
      // it is visible again (FrameController reads this flag and restarts the
      // loop, not just the frameloop state, when it flips back).
      const hidden = progress >= 1;
      if (hidden !== scroll.hidden) {
        scroll.hidden = hidden;
        scroll.onHidden?.(hidden);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      globe.style.opacity = "";
      globe.style.transform = "";
      scroll.local = 0;
      scroll.hidden = false;
      scroll.onHidden?.(false);
    };
  }, [isMobile]);

  return (
    <div
      ref={ref}
      aria-hidden
      data-earth-stage
      className="pointer-events-none fixed inset-0 z-0 bg-background"
    >
      <Backdrop />
      {isMobile === false && (
        <>
          {/* Model and its glow share one focus level, so the backdrop stays
              put while the 3D recedes under the logs. */}
          <div className="cine-focus">
            <div className="cine-glow" />
            <div className="absolute inset-0">
              <EarthScene />
            </div>
          </div>
          {/* Text tint: full-width wash on small screens, left fade on desktop */}
          <div className="absolute inset-0 bg-background/20 lg:bg-transparent lg:bg-linear-to-r lg:from-background/60 lg:via-background/15 lg:to-transparent" />
        </>
      )}
      {isMobile === true && (
        <div ref={globeRef} className="earth-globe-mobile">
          <div className="cine-glow" />
          <div className="absolute inset-0">
            <EarthScene mobile />
          </div>
        </div>
      )}
    </div>
  );
}
