"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { lenisStore } from "@/components/effects/lenisStore";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Scrolls to the exact position where a scene fills the screen
function scrollToScene(st: ScrollTrigger, index: number, last: number) {
  const y = st.start + (index / last) * (st.end - st.start);

  if (lenisStore.instance) {
    lenisStore.instance.scrollTo(y, { duration: 1.6 });
  } else {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }
}

export default function JourneyNav({
  labels,
  ariaLabel,
  hint,
}: {
  labels: string[];
  ariaLabel: string;
  hint: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const trigger = useRef<ScrollTrigger | null>(null);
  const visible = useRef(true);
  const [active, setActive] = useState(0);
  const last = labels.length - 1;

  // Track which scene we're on, and hide everything once the hero has ended
  useGSAP(
    () => {
      const root = rootRef.current;
      const section = root?.closest("section");
      if (!root || !section) return;

      const setHidden = (hidden: boolean) => {
        visible.current = !hidden;
        root.dataset.hidden = String(hidden);
      };

      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => setActive(Math.round(self.progress * last)),
        onLeave: () => setHidden(true),
        onEnterBack: () => setHidden(false),
      });

      trigger.current = st;
      if (st.scroll() > st.end) setHidden(true);
    },
    { scope: rootRef, dependencies: [last] },
  );

  // Arrow keys / Page Up / Page Down move one scene at a time
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = trigger.current;
      if (!st || !visible.current) return;
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;

      // Never hijack keys while typing in a form
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;

      let dir = 0;
      if (e.key === "ArrowDown" || e.key === "PageDown") dir = 1;
      else if (e.key === "ArrowUp" || e.key === "PageUp") dir = -1;
      else return;

      const next = Math.round(st.progress * last) + dir;
      if (next < 0 || next > last) return; // past the ends: let the page scroll normally

      e.preventDefault();
      if (e.repeat) return; // holding the key moves one scene, not five
      scrollToScene(st, next, last);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [last]);

  return (
    <div
      ref={rootRef}
      className="relative z-20 transition-opacity duration-300 data-[hidden=true]:pointer-events-none data-[hidden=true]:opacity-0"
    >
      {/* Side nav */}
      <nav
        aria-label={ariaLabel}
        className="fixed end-3 top-1/2 -translate-y-1/2 lg:end-6"
      >
        <ol className="flex flex-col items-end gap-4">
          {labels.map((label, i) => {
            const isActive = i === active;
            return (
              <li key={label}>
                <button
                  type="button"
                  aria-label={label}
                  aria-current={isActive ? "step" : undefined}
                  onClick={() => trigger.current && scrollToScene(trigger.current, i, last)}
                  className="group flex items-center gap-3 py-0.5 text-xs"
                >
                  <span
                    className={`hidden font-medium uppercase tracking-widest transition-opacity duration-300 lg:inline ${
                      isActive
                        ? "text-foreground opacity-100"
                        : "text-muted opacity-0 group-hover:opacity-100"
                    }`}
                  >
                    {String(i).padStart(2, "0")} {label}
                  </span>
                  <span
                    className={`block rounded-full transition-all duration-300 ${
                      isActive
                        ? "size-3 bg-current text-glow shadow-[0_0_12px_currentColor]"
                        : "size-2 bg-muted/50 group-hover:bg-muted"
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Hint, only on the first scene */}
      <div
        aria-hidden
        className={`pointer-events-none fixed inset-x-0 bottom-6 flex flex-col items-center gap-3 text-xs uppercase tracking-widest text-muted transition-opacity duration-500 ${
          active === 0 ? "opacity-100" : "opacity-0"
        }`}
      >
        <span>{hint}</span>
        <span className="block h-10 w-px bg-gradient-to-b from-glow to-transparent motion-safe:animate-pulse" />
      </div>
    </div>
  );
}