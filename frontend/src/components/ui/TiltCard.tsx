"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";

const MAX_TILT = 12; // degrees

export default function TiltCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  function onMove(e: PointerEvent<HTMLDivElement>) {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return; // no tilt on touch
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width; // 0 to 1
    const y = (e.clientY - r.top) / r.height; // 0 to 1

    el.style.setProperty("--ry", `${(x - 0.5) * MAX_TILT * 2}deg`);
    el.style.setProperty("--rx", `${(0.5 - y) * MAX_TILT * 2}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  }

  function onLeave() {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  }

  return (
    // Outer wrapper holds the perspective (the "camera")
    <div className={`h-full [perspective:1000px] ${className}`}>
      {/* The card surface: this is what rotates */}
      <div
        ref={ref}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        className="group relative h-full rounded-2xl border border-border bg-surface transition-[transform,box-shadow,border-color] duration-200 ease-out will-change-transform [transform-style:preserve-3d] hover:border-primary/60 hover:shadow-[0_30px_60px_-25px_rgba(0,0,0,0.5)]"
        style={{
          transform: "rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
        }}
      >
        {/* Glare: sits on the surface, under the content */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 [background:radial-gradient(circle_at_var(--mx,50%)_var(--my,50%),rgba(61,220,151,0.22),transparent_55%)]"
        />
        {/* Content layer: children can float at different heights */}
        <div className="relative h-full p-6 [transform-style:preserve-3d]">
          {children}
        </div>
      </div>
    </div>
  );
}   