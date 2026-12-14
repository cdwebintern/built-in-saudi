"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useIsMobile } from "@/hooks/useIsMobile";
import type { Chapter } from "./ChapterNav";

gsap.registerPlugin(ScrollTrigger);

// ChapterNav owns scroll listeners, the active-step state and the arrow-key
// navigation. Load it on demand, so a phone or a tablet never downloads or
// initialises any of it: the arc is simply not part of those pages.
const ChapterNav = dynamic(() => import("./ChapterNav"), {
  ssr: false,
  // Reserve the arc's own height (48px row + caption/margins) while the chunk
  // loads, so the sticky header never collapses and then pushes the page down.
  loading: () => (
    <div
      aria-hidden
      className="h-[4.125rem] w-[min(290px,calc(100vw-32px))]"
    />
  ),
});

/**
 * The chapter arc that sits in the cinema header below the brand row.
 *
 * Below 1200px it is not mounted at all (rather than hidden with CSS), which
 * also removes its row from the sticky header. That shortens the header, so
 * the page is re-measured here: every ScrollTrigger is refreshed once the
 * arc's absence has settled, and once more after fonts/images land, so later
 * sections start and end at the right scroll positions.
 */
export default function ChapterArc({
  chapters,
  hint,
}: {
  chapters: Chapter[];
  hint: string;
}) {
  // 1200px hides the arc on phones and on tablets (768px to 1199px).
  const hideArc = useIsMobile(1200);

  useEffect(() => {
    if (hideArc !== true) return;

    // Wait one frame so the shorter header has been laid out, then refresh.
    // The timeout catches late web-font swaps; neither value depends on scroll.
    const refresh = () => ScrollTrigger.refresh();
    const frame = requestAnimationFrame(refresh);
    const timer = window.setTimeout(refresh, 350);
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [hideArc]);

  // Nothing before the breakpoint resolves (SSR and first client render agree),
  // and nothing at all on phones and tablets.
  if (hideArc !== false) return null;

  return (
    // The row is pulled up over the brand row, so it must not swallow clicks:
    // only the arc's own buttons take the pointer.
    <div className="pointer-events-none relative -mt-8 flex justify-center pb-1">
      <ChapterNav chapters={chapters} hint={hint} />
    </div>
  );
}
