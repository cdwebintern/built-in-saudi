import { useTranslations } from "next-intl";
import Backdrop from "@/components/cinema/Backdrop";
import CinemaChrome from "@/components/cinema/CinemaChrome";
import Log from "@/components/cinema/Log";
import { SITE } from "@/lib/site";

// The country desk route follows the same night shoot as the rest of the site:
// an opening title card over the dusk landscape, then the desks and centres as
// numbered manifests.
export default function CountryDesk() {
  const t = useTranslations("CountryDesk");
  const story = useTranslations("Story");
  const countries = t.raw("desks.countries") as string[];
  const centres = t.raw("centres.items") as string[];

  const chapters = [
    { id: "beginning", label: t("chapters.opening") },
    { id: "desks", label: t("chapters.desks") },
    { id: "centres", label: t("chapters.centres") },
    { id: "start", label: t("chapters.start") },
  ];

  const enquiryHref = `mailto:${SITE.email}?subject=${encodeURIComponent(
    t("generalApplicationSubject"),
  )}`;

  return (
    <>
      {/* Fixed dusk landscape, same backdrop as the home stage */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-background"
      >
        <Backdrop />
        <div className="absolute inset-0 bg-background/25 lg:bg-transparent lg:bg-linear-to-r lg:from-background/60 lg:via-background/15 lg:to-transparent" />
      </div>

      <CinemaChrome
        chapters={chapters}
        hint={story("hint")}
        current="countryDesk"
      />

      {/* Opening credits */}
      <section
        id="beginning"
        data-chapter="beginning"
        className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center px-5 pt-24 pb-24 text-center"
      >
        <p className="u-caps text-accent/90">{t("badge")}</p>

        <h1 className="cinema-title mt-7 max-w-5xl text-[clamp(20px,calc((100vw-32px)/24),44px)] text-foreground">
          <span className="block">{t("titleLine1")}</span>
          <span className="block">{t("titleLine2")}</span>
        </h1>

        <p className="mt-7 max-w-[34em] font-body text-base tracking-[0.08em] text-foreground/85 sm:text-xl">
          {t("description")}
        </p>

        <div className="mt-10 flex flex-col items-center gap-5 sm:flex-row">
          <a href="#desks" className="bracket-btn">
            {t("primaryCta")}
          </a>
          <a
            href={enquiryHref}
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {t("secondaryCta")}
          </a>
        </div>
      </section>

      {/* Log 01 — the country desks, printed as a manifest */}
      <Log id="desks" index={1} count={3} title={t("desks.title")}>
        <div className="log-copy log-copy--caret">
          <p>{t("desks.intro")}</p>
        </div>

        <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {countries.map((country, i) => (
            <li key={country} className="border-t border-border/50 pt-3">
              <p className="flex gap-3 text-sm">
                <span className="u-caps pt-0.5 text-glow/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-foreground">{country}</span>
              </p>
              <p className="mt-1 ps-8 text-[12px] leading-relaxed text-muted">
                {t("desks.note")}
              </p>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 02 — the fulfilment centres */}
      <Log id="centres" index={2} count={3} title={t("centres.title")}>
        <div className="log-copy">
          <p>{t("centres.intro")}</p>
        </div>

        <ul className="mt-6 border-t border-border/70">
          {centres.map((centre, i) => (
            <li
              key={centre}
              className="grid gap-1 border-b border-border/50 py-2.5 sm:grid-cols-[3.5rem_1fr] sm:gap-5"
            >
              <span className="u-caps pt-1 text-glow/60">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-body text-[15px] font-medium tracking-wide text-foreground">
                {centre}
              </span>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 03 — the handover */}
      <Log id="start" index={3} count={3} title={t("start.title")} align="center">
        <div className="log-copy log-copy--caret mx-auto max-w-[32em]">
          <p>{t("start.text")}</p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-5">
          <a
            href={SITE.whatsapp}
            target="_blank"
            rel="noreferrer"
            className="bracket-btn px-6 py-3.5 text-[10px]"
          >
            {t("start.whatsapp")}
          </a>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a
              href={`mailto:${SITE.email}`}
              className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
            >
              {t("start.email")}
            </a>
            <a
              href={SITE.phoneHref}
              className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
            >
              {t("start.phone")}
            </a>
            <a
              href={SITE.zoom}
              target="_blank"
              rel="noreferrer"
              className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
            >
              {t("start.zoom")}
            </a>
          </div>
        </div>
      </Log>
    </>
  );
}
