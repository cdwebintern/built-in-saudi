"use client";

import { useEffect, useRef } from "react";

// A ring with a little inertia. It sits under nothing in the tab order and
// only decorates, so it is hidden from assistive tech and never captures input.
export default function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const target = { x: -100, y: -100 };
    const pos = { x: -100, y: -100 };
    let frame = 0;

    const render = () => {
      // The lag is what makes the ring feel like a lens rather than a second arrow
      pos.x += (target.x - pos.x) * 0.18;
      pos.y += (target.y - pos.y) * 0.18;
      el.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
      frame = requestAnimationFrame(render);
    };

    const onMove = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      el.dataset.on = "true";
      const hit = (e.target as Element | null)?.closest(
        "a, button, [role='button'], input, textarea, select",
      );
      el.dataset.hover = hit ? "true" : "false";
    };

    const onLeave = () => {
      el.dataset.on = "false";
    };

    frame = requestAnimationFrame(render);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <div ref={ref} aria-hidden className="cine-cursor" />;
}
