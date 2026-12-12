import type { ReactNode } from "react";
import { LOG_COUNT } from "./chapters";

// One chapter of the story. Every log shares the same header and holo backdrop
// so the page reads as a sequence of mission transmissions over the landscape.
export default function Log({
  id,
  index,
  title,
  align = "left",
  place = "start",
  count = LOG_COUNT,
  wide = false,
  children,
  className = "",
}: {
  id: string;
  /** Log number, 1-based. The opening is log 00. */
  index: number;
  title: string;
  align?: "left" | "center";
  /** Where the copy column sits in the frame. Charts stay out of the way. */
  place?: "start" | "center";
  /** Total logs on this page. Defaults to the home page's journey length. */
  count?: number;
  /** Let the log run to the full column width for media and card grids. */
  wide?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const centered = align === "center";
  // A centred column keeps its copy ranged left, so a wide paragraph stays
  // readable; the block is only moved into the middle of the frame.
  const centredBlock = !centered && place === "center";

  // Below 768px a chapter is content-height, so the gap to the next one is
  // exactly the section rhythm (2 × --section-space) for every log. From
  // `md` up the films' full-screen chapters are untouched.
  return (
    <section
      id={id}
      data-chapter={id}
      className={`section flex items-center md:min-h-dvh ${className}`}
    >
      <div
        className={`section__inner flex ${centered || centredBlock ? "justify-center" : ""}`}
      >
        <div
          className={`holo w-full ${
            centered
              ? "holo--center max-w-[42em] text-center"
              : centredBlock
                ? `holo--center mx-auto text-start ${wide ? "max-w-[64em]" : "max-w-[42em]"}`
                : wide
                  ? "max-w-[64em] text-start"
                  : "max-w-[36em] text-start"
          }`}
        >
          {!centered && !centredBlock && (
            <span
              aria-hidden
              className="log-rail absolute -start-5 top-0 bottom-0 hidden text-glow/50 sm:block"
            />
          )}
          <p className={`log-header ${centered ? "justify-center" : ""}`}>
            Log {String(index).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </p>
          <h2 className={`log-title mt-[var(--space-16)] ${centered ? "text-balance" : ""}`}>{title}</h2>
          <div className="mt-[var(--space-24)]">{children}</div>
        </div>
      </div>
    </section>
  );
}
