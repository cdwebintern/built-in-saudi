"use client";

import type { MouseEvent, ReactNode } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import { lenisStore } from "@/components/effects/lenisStore";

// Scroll to the very top with whatever is driving scrolling: Lenis when it is
// running, the browser otherwise. Uses the same easing on every route.
function scrollToTop() {
  const lenis = lenisStore.instance;
  if (lenis) {
    lenis.scrollTo(0, { duration: 1.1 });
    return;
  }
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

export default function HomeLink({
  children,
  className,
  ariaCurrent,
  onClick: onNavigate,
}: {
  children: ReactNode;
  className?: string;
  /** Marks the active route, e.g. `"page"` for the menu's current item. */
  ariaCurrent?: "page";
  /** Fired on every click, e.g. so a menu can close itself. */
  onClick?: () => void;
}) {
  const pathname = usePathname();

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    onNavigate?.();
    // On the home page a Link to "/" is a no-op, so scroll up by hand.
    // From any other page let the router navigate; it resets the scroll itself.
    if (pathname !== "/") return;
    e.preventDefault();
    scrollToTop();
  }

  return (
    <Link
      href="/"
      onClick={onClick}
      aria-current={ariaCurrent}
      className={className}
    >
      {children}
    </Link>
  );
}
