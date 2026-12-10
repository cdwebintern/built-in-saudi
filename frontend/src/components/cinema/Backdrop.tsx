// The home page's continuous shot: a dusk horizon behind the point-cloud
// landscape. CSS rather than WebGL, so it costs nothing and holds up on phones
// while the map does the heavy lifting on top of it.
export default function Backdrop({
  variant = "full",
}: {
  /**
   * "sky" paints only the sky and cloud banks. The sticky chrome reuses this
   * for its top strip: the landscape below is never in frame up there, so the
   * strip stays identical to the stage without duplicating the SVG gradients.
   */
  variant?: "full" | "sky";
} = {}) {
  const full = variant === "full";

  return (
    <div aria-hidden className="cine-backdrop">
      <div className="cine-sky" />
      {full && <div className="cine-haze" />}

      <div className="cine-cloud cine-cloud--a" />
      <div className="cine-cloud cine-cloud--b" />
      <div className="cine-cloud cine-cloud--c" />
      <div className="cine-cloud cine-cloud--d" />

      {full && (
        <>
          <div className="cine-horizon" />
          <div className="cine-fog" />

          <svg
            className="cine-ridges"
            viewBox="0 0 1440 520"
            preserveAspectRatio="none"
            fill="none"
          >
            <defs>
              {/* Ridge colours come from globals.css, so the landscape follows
                  the theme from day sand to dusk silhouette. */}
              <linearGradient id="ridge-far" x1="0" y1="0" x2="0" y2="1">
                <stop className="cine-ridge-far-a" offset="0" />
                <stop className="cine-ridge-far-b" offset="1" />
              </linearGradient>
              <linearGradient id="ridge-near" x1="0" y1="0" x2="0" y2="1">
                <stop className="cine-ridge-near-a" offset="0" />
                <stop className="cine-ridge-near-b" offset="1" />
              </linearGradient>
            </defs>
            <path
              d="M0 336 C120 320 220 300 334 314 C440 327 506 358 616 348 C722 338 802 300 912 307 C1022 314 1104 344 1214 335 C1312 327 1380 310 1440 320 L1440 520 L0 520 Z"
              fill="url(#ridge-far)"
            />
            <path
              d="M0 402 C112 386 202 362 306 376 C414 390 474 426 584 416 C694 406 766 370 886 378 C1002 386 1086 420 1206 408 C1322 396 1382 376 1440 384 L1440 520 L0 520 Z"
              fill="url(#ridge-near)"
            />
          </svg>
        </>
      )}
    </div>
  );
}
