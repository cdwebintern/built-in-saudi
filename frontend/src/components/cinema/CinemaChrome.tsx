import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import HomeLink from "@/components/layout/HomeLink";
import { SITE } from "@/lib/site";
import ThemeToggle from "@/components/ui/ThemeToggle";
import MobileMenu from "@/components/layout/MobileMenu";
import ChapterArc from "./ChapterArc";
import type { Chapter } from "./ChapterNav";
import { CHAPTER_KEYS } from "./chapters";

// Fixed furniture for the cinema routes: it replaces the site bar entirely, so
// navigation lives in the brand, the arc and the bottom rail.
export default function CinemaChrome({
  chapters: chapterLinks,
  hint,
  current = "home",
}: {
  /** Scene arc for this page. Defaults to the home page's chapters. */
  chapters?: Chapter[];
  hint?: string;
  /** Page the chrome sits on; its own link is left out of the bottom rail. */
  current?: "home" | "about" | "services" | "blog" | "countryDesk" | "contact";
} = {}) {
  const t = useTranslations("Story");
  const tHeader = useTranslations("Header");
  const chapters =
    chapterLinks ??
    CHAPTER_KEYS.map((key) => ({
      id: key,
      label: t(`chapters.${key}`),
    }));

  // Primary destinations. Home leads the mobile menu; on desktop the wordmark
  // already links home, so it is filtered out of the row beside it.
  const navLinks = [
    { href: "/", label: tHeader("home") },
    { href: "/about", label: tHeader("about") },
    { href: "/services", label: tHeader("services") },
    { href: "/country-desk", label: tHeader("countryDesk") },
    { href: "/blog", label: tHeader("blog") },
  ] as const;

  return (
    <>
      {/* Sticky and in flow, so the opening section starts below it. The bar
          paints nothing of its own: the fixed stage shows straight through it.
          The blurred band is masked to fade out below the bar, so scrolled
          sections soften away instead of running over the links and arc. */}
      <header className="sticky top-0 z-30">
        <div
          aria-hidden
          className="pointer-events-none fixed inset-x-0 top-0 h-40 backdrop-blur-md backdrop-saturate-150 [mask-image:linear-gradient(to_bottom,#000_0,#000_7rem,transparent_9.5rem)]"
        />
        <div className="relative flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <HomeLink className="group flex items-center gap-3">
              <span className="relative flex size-8 items-center justify-center border border-glow/35 transition-colors group-hover:border-glow/70">
                <span className="size-1.5 rotate-45 bg-glow shadow-[0_0_10px_currentColor]" />
              </span>
              <span className="u-caps hidden whitespace-nowrap text-[10px] text-foreground/75 transition-colors hover:text-foreground sm:block">
                {SITE.name}
              </span>
            </HomeLink>

            {/* Primary destinations sit on the brand row; the arc owns the row
                below it. */}
            <nav
              aria-label={tHeader("primaryNav")}
              className="ms-3 hidden items-center gap-3 border-s border-border/60 ps-5 md:flex lg:gap-5"
            >
              {navLinks
                .filter((link) => link.href !== "/")
                .map((link) => (
                  // The vertical padding grows the click area to about 39px tall
                  // without moving the row: the negative margin takes it back.
                  <Link
                    key={link.href}
                    href={link.href}
                    className="u-caps -my-3 whitespace-nowrap py-3 text-[10px] text-muted transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                ))}
            </nav>
          </div>

          {/* The site bar (and its theme switch) is hidden behind the cinema
              chrome, so both controls live in this corner instead. */}
          <div className="flex shrink-0 items-center gap-2">
            {current !== "contact" && (
              // The wrapper hides the button on phones: .bracket-btn sets its own
              // display, which would win over a `hidden` class on the link.
              <span className="hidden md:block">
                <Link href="/contact" className="bracket-btn px-4 py-2.5 text-[10px]">
                  {tHeader("contact")}
                </Link>
              </span>
            )}
            <ThemeToggle />
            <MobileMenu
              links={[
                ...navLinks,
                ...(current !== "contact"
                  ? [{ href: "/contact", label: tHeader("contact") }]
                  : []),
              ]}
              labels={{
                open: tHeader("openMenu"),
                close: tHeader("closeMenu"),
                menu: tHeader("menu"),
              }}
            />
          </div>
        </div>

        {/* The arc lives in the bar, so it can never be overlapped by a
            section scrolling up behind it. Its whole row is left out on
            phones, so no empty gap is left in the header. */}
        <ChapterArc chapters={chapters} hint={hint ?? t("hint")} />
      </header>

      <div aria-hidden className="cine-grain" />
      <div aria-hidden className="cine-scanlines" />
      <div aria-hidden className="cine-vignette" />
    </>
  );
}
