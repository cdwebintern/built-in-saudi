import type { ReactNode } from "react";

// One chapter of the story. Every log shares the same holo backdrop so the
// page reads as a sequence of mission transmissions over the landscape.
export default function Log({
  id,
  title,
  align = "left",
  place = "start",
  wide = false,
  children,
  className = "",
}: {
  id: string;
  title: string;
  align?: "left" | "center";
  /** Where the copy column sits in the frame. Charts stay out of the way. */
  place?: "start" | "center";
  /** Let the log run to the full column width for media and card grids. */
  wide?: boolean;
  children: ReactNode;
  className?: string;
}) {
  const centered = align === "center";
  // A centred column keeps its copy ranged left, so a wide paragraph stays
  // readable; the block is only moved into the middle of the frame.
  const centredBlock = !centered && place === "center";

  // Every chapter is content-height on every screen. The gap to the next one
  // is exactly the section rhythm (2 × --section-space), so a short log never
  // leaves a blank viewport between it and the next heading.
  return (
    <section
      id={id}
      data-chapter={id}
      className={`section ${className}`}
    >
      <div
        className={`section__inner flex ${centered || centredBlock ? "justify-center" : ""}`}
      >
        <div
          className={`holo w-full ${
            centered
              ? `holo--center text-center ${wide ? "max-w-[64em]" : "max-w-[42em]"}`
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
          <h2 className={`log-title mt-[var(--space-16)] ${centered ? "text-balance" : ""}`}>{title}</h2>
          <div className="mt-[var(--space-24)]">{children}</div>
        </div>
      </div>
    </section>
  );
}
