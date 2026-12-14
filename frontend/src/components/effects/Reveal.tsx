"use client";

import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect } from "react";

// On the client the observer arms before paint, so a client-side navigation
// never flashes the finished blocks before their entrance starts.
const useBrowserEffect =
  typeof window === "undefined" ? useEffect : useLayoutEffect;

const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
const DURATION = 720;
const LIFT = "translate3d(0, 22px, 0)";
const HERO_FAILSAFE = 5000;

// Elements already animated in this session. A WeakSet means the marker never
// touches the DOM, so hydration sees the same markup the server rendered.
const revealed = new WeakSet<Element>();

// One observer per route. Server-rendered elements marked with data-reveal are
// held at the start of a small lift-and-fade, then played when they scroll in.
// The Web Animations API keeps the effect out of the DOM: toggling a class
// mid-hydration would leave React with mismatched markup.
export default function Reveal() {
  const pathname = usePathname();

  useBrowserEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const nodes = Array.from(
      document.querySelectorAll<HTMLElement>("[data-reveal]"),
    ).filter((node) => !revealed.has(node));
    if (nodes.length === 0) return;

    // Park every block at the start frame. Paused animations still apply their
    // first keyframe, so nothing below the fold can flash before its entrance.
    const pending = new Map<HTMLElement, Animation>();
    for (const node of nodes) {
      const delay =
        Number.parseFloat(
          getComputedStyle(node).getPropertyValue("--reveal-delay"),
        ) || 0;

      const animation = node.animate(
        [
          { opacity: 0, transform: LIFT },
          { opacity: 1, transform: "translate3d(0, 0, 0)" },
        ],
        { duration: DURATION, delay, easing: EASE, fill: "both" },
      );
      animation.pause();
      pending.set(node, animation);
    }

    const play = (node: HTMLElement) => {
      const animation = pending.get(node);
      if (!animation) return;
      pending.delete(node);
      revealed.add(node);

      animation.play();
      // Drop the fill once finished: the resting state is the element's own
      // style, so leaving an animation attached only adds work.
      animation.finished
        .then(() => animation.cancel())
        .catch(() => {});
    };

    // The curtain covers the opening frame on a first visit. Hero copy waits
    // for its departure so the entrance is actually seen; on client-side
    // navigation there is no curtain and the copy plays immediately.
    const curtain = document.querySelector("[data-site-loader]");
    let curtainVisible = curtain !== null;
    const waitingHeroes = new Set<HTMLElement>();

    const releaseHeroes = () => {
      curtainVisible = false;
      for (const node of waitingHeroes) play(node);
      waitingHeroes.clear();
    };

    let failsafe = 0;
    const onCurtainLeaving = () => releaseHeroes();
    if (curtainVisible) {
      window.addEventListener("site:loader-lifted", onCurtainLeaving, {
        once: true,
      });
      // The loader has a CSS-only expiry; never let the hero stay hidden if
      // that path is the one that wins.
      failsafe = window.setTimeout(releaseHeroes, HERO_FAILSAFE);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          const node = entry.target as HTMLElement;
          observer.unobserve(node);

          if (node.dataset.reveal === "hero" && curtainVisible) {
            waitingHeroes.add(node);
            continue;
          }

          play(node);
        }
      },
      // Start a little before the block reaches the bottom edge, so the lift
      // settles just as the content becomes readable.
      { rootMargin: "0px 0px -10% 0px", threshold: 0.01 },
    );

    nodes.forEach((node) => observer.observe(node));

    return () => {
      observer.disconnect();
      window.removeEventListener("site:loader-lifted", onCurtainLeaving);
      window.clearTimeout(failsafe);
      for (const animation of pending.values()) animation.cancel();
      pending.clear();
    };
  }, [pathname]);

  return null;
}
