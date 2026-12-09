"use client";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

// The icon pair is driven by the `.dark` class on <html>, which next-themes
// sets before first paint, so the switch never flashes the wrong state while
// React hydrates. Clicking only needs the DOM to know which way to go.
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { setTheme } = useTheme();
  const [spinning, setSpinning] = useState(false);

  // Let the ripple and the icon swing finish before the next click can replay
  useEffect(() => {
    if (!spinning) return;
    const id = window.setTimeout(() => setSpinning(false), 640);
    return () => window.clearTimeout(id);
  }, [spinning]);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    setSpinning(true);
    setTheme(next ? "dark" : "light");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      data-spinning={spinning}
      aria-label="Switch between light and dark mode"
      title="Light / dark mode"
      className={`theme-toggle ${className}`}
    >
      <span aria-hidden className="theme-toggle__disc">
        <Sun className="theme-toggle__icon theme-toggle__sun" strokeWidth={1.6} />
        <Moon className="theme-toggle__icon theme-toggle__moon" strokeWidth={1.6} />
      </span>
      <span aria-hidden className="theme-toggle__ring" />
    </button>
  );
}
