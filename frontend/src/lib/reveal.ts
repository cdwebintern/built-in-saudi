import type { CSSProperties } from "react";

type RevealKind = "scroll" | "hero";

// Spread onto a server-rendered element to opt it into the scroll reveal.
// `delay` staggers siblings that enter the viewport in the same batch.
// `kind: "hero"` waits for the first-visit curtain to lift before playing, so
// the opening copy is not already finished when the page becomes visible.
export function reveal(delay = 0, kind: RevealKind = "scroll") {
  return {
    "data-reveal": kind === "hero" ? "hero" : "",
    style: delay
      ? ({ "--reveal-delay": `${delay}ms` } as CSSProperties)
      : undefined,
  } as const;
}
