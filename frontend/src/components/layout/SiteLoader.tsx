"use client";

import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

// The loader is deliberately short-lived: it covers the first paint while the
// web fonts and the document's critical resources settle, then gets out of the
// way. The cap guarantees a slow network or a broken asset can never trap the
// visitor behind the overlay.
const MIN_VISIBLE = 450;
const MAX_WAIT = 3500;
const SCENE_WAIT = 2200;
const FADE_MS = 650;

export default function SiteLoader() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const started = performance.now();
    const waiters: Promise<unknown>[] = [];

    // Type is the first thing the opening paints, so wait for the self-hosted
    // fonts before lifting the curtain.
    if (document.fonts?.ready) waiters.push(document.fonts.ready);

    // `load` covers the styles, scripts and any eager imagery the first screen
    // needs. Late, below-the-fold media stays lazy and must not hold the gate.
    if (document.readyState !== "complete") {
      waiters.push(
        new Promise<void>((resolve) => {
          window.addEventListener("load", () => resolve(), { once: true });
        }),
      );
    }

    // The home opening is a WebGL scene. It is the hero visual, so hold the
    // curtain until its first frame has painted. A short per-scene cap means a
    // missing context or a slow device still reaches the page promptly.
    let sceneTimer = 0;
    if (
      document.querySelector("[data-earth-stage]") &&
      document.documentElement.dataset.scene !== "ready"
    ) {
      waiters.push(
        new Promise<void>((resolve) => {
          const done = () => {
            window.clearTimeout(sceneTimer);
            resolve();
          };
          sceneTimer = window.setTimeout(done, SCENE_WAIT);
          window.addEventListener("site:scene-ready", done, { once: true });
        }),
      );
    }

    let cancelled = false;
    let timer = 0;
    let cap = 0;

    const reveal = () => {
      window.clearTimeout(cap);
      const remaining = Math.max(0, MIN_VISIBLE - (performance.now() - started));
      timer = window.setTimeout(() => setLeaving(true), remaining);
    };

    const ready = waiters.length
      ? Promise.all(waiters)
      : Promise.resolve();
    const limit = new Promise<void>((resolve) => {
      cap = window.setTimeout(resolve, MAX_WAIT);
    });

    Promise.race([ready, limit]).then(() => {
      if (!cancelled) reveal();
    });

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(cap);
      window.clearTimeout(sceneTimer);
    };
  }, []);

  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(() => {
      setGone(true);
      // Hero copy is parked until the curtain is fully gone, so the opening
      // entrance is actually seen instead of playing behind the fade.
      window.dispatchEvent(new Event("site:loader-lifted"));
    }, FADE_MS);
    return () => window.clearTimeout(timer);
  }, [leaving]);

  if (gone) return null;

  return (
    <div
      data-site-loader
      data-state={leaving ? "leaving" : "visible"}
      role="status"
      aria-live="polite"
      className="site-loader"
    >
      <div className="site-loader__inner">
        <span aria-hidden className="site-loader__mark" />
        <p className="site-loader__wordmark u-caps">{SITE.name}</p>
        <span aria-hidden className="site-loader__track">
          <span className="site-loader__bar" />
        </span>
      </div>
      <span className="sr-only">Loading</span>
    </div>
  );
}
