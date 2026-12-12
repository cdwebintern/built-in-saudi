"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { Link, usePathname } from "@/i18n/navigation";
import HomeLink from "./HomeLink";

export type MobileNavLink = { href: string; label: string };

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Hamburger + slide-down panel for viewports below 768px. Desktop nav is left
 * to the parent; this component is hidden at `md` and up.
 *
 * Handles: icon morph to X, Esc / outside click / route change / link click to
 * close, focus trap and focus return, body scroll lock, 44px targets.
 */
export default function MobileMenu({
  links,
  labels,
  buttonClassName = "",
}: {
  links: MobileNavLink[];
  labels: { open: string; close: string; menu: string };
  /** Extra classes for the trigger, e.g. to match the surrounding chrome. */
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const close = useCallback((restoreFocus = true) => {
    setOpen(false);
    if (restoreFocus) buttonRef.current?.focus();
  }, []);

  // next/link clicks close the panel from their own handler; browser
  // back/forward is caught here, so a history move never leaves it hanging.
  useEffect(() => {
    const onPopState = () => setOpen(false);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Esc closes; Tab is trapped inside the panel; outside click closes.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab") return;

      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE),
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (panelRef.current?.contains(target)) return;
      if (buttonRef.current?.contains(target)) return;
      close(false);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);

    // Move focus into the panel once it is open.
    const timer = window.setTimeout(() => {
      panelRef.current
        ?.querySelector<HTMLElement>('a[href], button:not([disabled])')
        ?.focus();
    }, 60);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, close]);

  // Lock page scroll while the panel is open; always restore on close/unmount.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const body = document.body;
    const prevRoot = root.style.overflow;
    const prevBody = body.style.overflow;
    const prevPadding = body.style.paddingRight;
    const gutter = window.innerWidth - root.clientWidth;

    root.style.overflow = "hidden";
    body.style.overflow = "hidden";
    if (gutter > 0) body.style.paddingRight = `${gutter}px`;

    return () => {
      root.style.overflow = prevRoot;
      body.style.overflow = prevBody;
      body.style.paddingRight = prevPadding;
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label={open ? labels.close : labels.open}
        aria-expanded={open}
        aria-controls={panelId}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className={`relative grid size-11 shrink-0 place-items-center rounded-full border border-border bg-surface/70 text-foreground transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary ${buttonClassName}`}
      >
        <span className="mobile-menu-icon" data-open={open} aria-hidden>
          <span />
          <span />
          <span />
        </span>
      </button>

      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        data-open={open}
        className="mobile-menu fixed inset-x-3 top-[calc(4rem+env(safe-area-inset-top))] z-50 max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain rounded-xl border border-border bg-surface/95 p-2 shadow-[0_24px_60px_-20px_rgba(1,30,40,0.45)] backdrop-blur-xl"
      >
        <nav aria-label={labels.menu} className="flex flex-col">
          {links.map((link) => {
            const active = pathname === link.href;
            const className = `flex min-h-11 items-center rounded-lg px-4 font-body text-base text-foreground/85 transition-colors hover:bg-surface-2 hover:text-foreground focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary ${
              active ? "bg-surface-2 text-foreground" : ""
            }`;
            return link.href === "/" ? (
              <HomeLink
                key={link.href}
                className={className}
                ariaCurrent={active ? "page" : undefined}
                onClick={() => close()}
              >
                {link.label}
              </HomeLink>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => close()}
                aria-current={active ? "page" : undefined}
                className={className}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
