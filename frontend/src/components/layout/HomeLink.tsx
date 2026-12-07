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
}: {
  children: ReactNode;
  className?: string;
}) {
  const pathname = usePathname();

  function onClick(e: MouseEvent<HTMLAnchorElement>) {
    // On the home page a Link to "/" is a no-op, so scroll up by hand.
    // From any other page let the router navigate; it resets the scroll itself.
    if (pathname !== "/") return;
    e.preventDefault();
    scrollToTop();
  }

  return (
    <Link href="/" onClick={onClick} className={className}>
      {children}
    </Link>
  );
}
