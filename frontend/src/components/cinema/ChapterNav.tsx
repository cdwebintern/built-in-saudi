"use client";

import { useEffect, useRef, useState } from "react";
import { lenisStore } from "@/components/effects/lenisStore";

export type Chapter = { id: string; label: string };

const pad = (n: number) => String(n).padStart(2, "0");

// Uses the same smooth scroll the rest of the page runs on, so jumping between
// logs feels identical to scrolling there by hand.
export function scrollToChapter(id: string) {
  const el = document.getElementById(id);
  if (!el) return;

  const lenis = lenisStore.instance;
  if (lenis) {
    lenis.scrollTo(el, { duration: 1.6 });
    return;
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({
    top: el.getBoundingClientRect().top + window.scrollY,
    behavior: reduce ? "auto" : "smooth",
  });
}

export default function ChapterNav({
  chapters,
  hint,
}: {
  chapters: Chapter[];
  hint: string;
}) {
  const [active, setActive] = useState(0);
  const [started, setStarted] = useState(false);
  const activeRef = useRef(0);
  const last = chapters.length - 1;

  // Active scene = the last log whose top has passed the middle of the screen.
  // Cheap and immune to the partial visibility that full-height sections have.
  useEffect(() => {
    const sections = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => el !== null);
    let frame = 0;

    const update = () => {
      frame = 0;
      const mid = window.innerHeight * 0.5;
      let next = 0;
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= mid) next = i;
      });
      activeRef.current = next;
      setActive(next);
      setStarted(window.scrollY > window.innerHeight * 0.55);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters]);

  // Arrow keys live up to the hint printed on the opening screen
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;

      const dir =
        e.key === "ArrowDown" || e.key === "PageDown"
          ? 1
          : e.key === "ArrowUp" || e.key === "PageUp"
            ? -1
            : 0;
      if (!dir || e.repeat) return;

      const next = activeRef.current + dir;
      if (next < 0 || next > last) return;
      e.preventDefault();
      scrollToChapter(chapters[next].id);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chapters, last]);

  return (
    <>
      {/* Shallow arc with one node per log, the reference's chapter map */}
      <nav
        aria-label={hint}
        data-started={started}
        className="fixed inset-x-0 top-16 z-50 mx-auto w-[min(290px,calc(100vw-32px))] transition-opacity duration-700 data-[started=false]:opacity-0 data-[started=false]:pointer-events-none sm:top-5"
      >
        <div className="relative h-12">
          <svg
            aria-hidden
            viewBox="0 0 290 48"
            className="absolute inset-0 h-full w-full overflow-visible fill-none stroke-glow/25 [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]"
          >
            <path d="M8 38 Q 145 -4 282 38" strokeWidth="1" />
          </svg>

          {chapters.map((chapter, i) => {
            const t = last === 0 ? 0 : i / last;
            const x = 3 + t * 94; // percent along the nav
            // Same quadratic as the SVG path, in percent of the 48px box
            const y = 79 - 160 * t * (1 - t);
            const isActive = i === active;
            return (
              <button
                key={chapter.id}
                type="button"
                aria-label={`${pad(i)} ${chapter.label}`}
                aria-current={isActive ? "step" : undefined}
                onClick={() => scrollToChapter(chapter.id)}
                className="group absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ left: `${x}%`, top: `${y}%` }}
              >
                <span
                  className={`absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500 ${
                    isActive
                      ? "size-2.5 bg-glow shadow-[0_0_0_5px_rgba(169,236,255,0.14),0_0_12px_currentColor]"
                      : "size-1.5 bg-glow/40 group-hover:bg-glow group-hover:shadow-[0_0_0_3px_rgba(169,236,255,0.12)]"
                  }`}
                />
              </button>
            );
          })}
        </div>

        <p className="u-caps mt-1 text-center text-[10px] text-glow/85 [text-shadow:0_1px_8px_rgba(5,7,10,0.95)]">
          {pad(active)} {chapters[active]?.label}
        </p>
      </nav>

      {/* Scroll cue: only while the opening is on screen */}
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-x-0 bottom-16 z-50 flex flex-col items-center gap-2 text-glow/70 transition-opacity duration-500 sm:bottom-6 ${
          active === 0 ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="u-caps text-[10px]">{hint}</span>
        <span className="block h-8 w-px bg-gradient-to-b from-glow/80 to-transparent motion-safe:animate-pulse" />
      </div>
    </>
  );
}
