"use client";

import { useEffect, useState } from "react";

/**
 * Tracks whether the viewport is below `breakpoint` (default 768px).
 *
 * The initial value is `undefined` so server and first client render agree;
 * callers should render no 3D (or any viewport-dependent markup) until it
 * resolves in the effect below. Resizing or rotating fires the media query
 * listener, so callers can mount/unmount heavy scenes with the breakpoint.
 */
export function useIsMobile(breakpoint = 768): boolean | undefined {
  const [isMobile, setIsMobile] = useState<boolean | undefined>(undefined);

  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${breakpoint - 0.02}px)`);
    const update = () => setIsMobile(query.matches);

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, [breakpoint]);

  return isMobile;
}

export default useIsMobile;
