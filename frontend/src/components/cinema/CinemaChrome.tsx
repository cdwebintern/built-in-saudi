import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import HomeLink from "@/components/layout/HomeLink";
import { SITE } from "@/lib/site";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ChapterNav, { type Chapter } from "./ChapterNav";
import Cursor from "./Cursor";
import { CHAPTER_KEYS } from "./chapters";

// Prerendering forbids reading the clock, so cache the year instead of making
// the whole route dynamic for one line of chrome.
async function Copyright() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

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
  current?: "home" | "about" | "countryDesk" | "contact";
} = {}) {
  const t = useTranslations("Story");
  const tHeader = useTranslations("Header");
  const chapters =
    chapterLinks ??
    CHAPTER_KEYS.map((key) => ({
      id: key,
      label: t(`chapters.${key}`),
    }));

  const links: { href: "/" | "/about" | "/country-desk"; label: string }[] =
    current === "home"
      ? [
          { href: "/about", label: tHeader("about") },
          { href: "/country-desk", label: tHeader("countryDesk") },
        ]
      : current === "about"
        ? [
            { href: "/", label: tHeader("home") },
            { href: "/country-desk", label: tHeader("countryDesk") },
          ]
        : current === "countryDesk"
          ? [
              { href: "/", label: tHeader("home") },
              { href: "/about", label: tHeader("about") },
            ]
          : [
              { href: "/", label: tHeader("home") },
              { href: "/about", label: tHeader("about") },
              { href: "/country-desk", label: tHeader("countryDesk") },
            ];

  // Primary destinations sit beside the wordmark. Services is a section on the
  // home page, so it keeps the shared anchor convention used by the site bar.
  const navLinks = [
    { href: "/about", label: tHeader("about") },
    { href: "/#services", label: tHeader("services") },
    { href: "/country-desk", label: tHeader("countryDesk") },
    { href: "/contact", label: tHeader("career") },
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
              <span className="u-caps hidden text-[10px] text-foreground/75 transition-colors hover:text-foreground sm:block">
                {SITE.name}
              </span>
            </HomeLink>

            {/* Primary destinations sit on the brand row; the arc owns the row
                below it. */}
            <nav
              aria-label={tHeader("primaryNav")}
              className="ms-3 hidden items-center gap-5 border-s border-border/60 ps-5 lg:flex"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="u-caps text-[10px] text-muted transition-colors hover:text-foreground"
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
              <Link
                href="/contact"
                className="bracket-btn px-4 py-2.5 text-[10px]"
              >
                {tHeader("contact")}
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>

        {/* The arc lives in the bar, so it can never be overlapped by a
            section scrolling up behind it. */}
        <div className="relative -mt-8 flex justify-center pb-1">
          <ChapterNav chapters={chapters} hint={hint ?? t("hint")} />
        </div>
      </header>

      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex items-end justify-between gap-4 sm:inset-x-6 sm:bottom-5">
        <p className="u-caps pointer-events-auto text-[9px] text-foreground/45 sm:text-[10px]">
          © <Copyright />
          <span className="hidden sm:inline"> {SITE.name}</span>
        </p>
        <div className="u-caps pointer-events-auto flex items-center gap-4 text-[9px] text-foreground/55 sm:gap-5 sm:text-[10px]">
          <a href={`mailto:${SITE.email}`} className="cine-underline">
            Email
          </a>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="cine-underline">
              {link.label}
            </Link>
          ))}
        </div>
      </div>

      <div aria-hidden className="cine-grain" />
      <div aria-hidden className="cine-scanlines" />
      <div aria-hidden className="cine-vignette" />
      <Cursor />
    </>
  );
}
