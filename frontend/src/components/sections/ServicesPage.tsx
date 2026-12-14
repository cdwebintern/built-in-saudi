import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Backdrop from "@/components/cinema/Backdrop";
import CinemaChrome from "@/components/cinema/CinemaChrome";
import Log from "@/components/cinema/Log";
import { SITE } from "@/lib/site";
import { reveal } from "@/lib/reveal";

const SERVICES = [
  "businessAdvocacy",
  "businessIntelligence",
  "businessMapping",
  "corporateProfiling",
  "corporateTradeAmbassador",
  "countryEntryStrategy",
  "globalExhibitionPass",
  "internationalTradeSupport",
  "licensingProcess",
  "meetingTradeAmbassador",
  "samplePrototype",
  "virtualBusinessNetwork",
] as const;

// The services route continues the night shoot: an opening title card over the
// dusk landscape, then the service manifest and the markets it is offered in.
export default function ServicesPage() {
  const t = useTranslations("ServicesPage");
  const items = useTranslations("ServicesPage.services.items");
  const story = useTranslations("Story");

  const chapters = [
    { id: "beginning", label: t("chapters.opening") },
    { id: "services", label: t("chapters.services") },
    { id: "markets", label: t("chapters.markets") },
    { id: "contact", label: t("chapters.contact") },
  ];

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
        current="services"
      />

      {/* Opening credits */}
      <section
        id="beginning"
        data-chapter="beginning"
        className="section flex flex-col items-center justify-center text-center"
      >
        <p {...reveal(0, "hero")} className="u-caps text-accent/90">
          {t("badge")}
        </p>

        <h1
          {...reveal(90, "hero")}
          className="cinema-title mt-[var(--space-24)] max-w-5xl text-[clamp(20px,calc((100vw-32px)/24),44px)] text-foreground"
        >
          <span className="block">{t("titleLine1")}</span>
          <span className="block">{t("titleLine2")}</span>
        </h1>

        <p
          {...reveal(190, "hero")}
          className="section-desc mt-[var(--space-24)] max-w-[34em]"
        >
          {t("description")}
        </p>

        <div
          {...reveal(280, "hero")}
          className="mt-[var(--space-32)] flex flex-col items-center gap-[var(--space-16)] sm:flex-row"
        >
          <a href="#services" className="bracket-btn">
            {t("primaryCta")}
          </a>
          <Link
            href="/contact"
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {t("secondaryCta")}
          </Link>
        </div>
      </section>

      {/* Log 01 — the service manifest, one card per service */}
      <Log id="services" title={t("services.title")} align="center" wide>
        <div className="log-copy log-copy--caret" {...reveal()}>
          <p>{t("services.intro")}</p>
        </div>

        <ul className="mt-[var(--space-32)] grid gap-x-[var(--space-24)] gap-y-[var(--space-24)] text-start sm:grid-cols-2">
          {SERVICES.map((key, i) => (
            <li
              key={key}
              {...reveal((i % 2) * 80)}
              className="flex min-h-40 flex-col rounded-2xl border border-border bg-surface p-7 text-start shadow-[0_14px_32px_-8px_rgba(1,30,40,0.16)] transition-shadow hover:shadow-[0_24px_45px_-12px_rgba(1,30,40,0.22)]"
            >
              <p className="flex gap-3 text-base">
                <span className="u-caps rounded-full bg-primary/15 px-2.5 py-1 text-primary">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-semibold text-foreground">
                  {items(`${key}.title`)}
                </span>
              </p>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                {items(`${key}.description`)}
              </p>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 02 — the markets the setup desk covers */}
      <Log id="markets" title={t("markets.title")} align="center">
        <div className="log-copy log-copy--caret" {...reveal()}>
          <p>{t("markets.intro")}</p>
        </div>

        <Link
          href="/country-desk"
          {...reveal(80)}
          className="bracket-btn mt-[var(--space-32)] px-5 py-3 text-[10px]"
        >
          {t("markets.cta")}
        </Link>
      </Log>

      {/* Log 03 — the handover */}
      <Log
        id="contact"
        title={t("contact.title")}
        align="center"
      >
        <div className="log-copy log-copy--caret mx-auto max-w-[32em]" {...reveal()}>
          <p>{t("contact.text")}</p>
        </div>

        <div
          {...reveal(80)}
          className="mt-[var(--space-32)] flex flex-col items-center gap-[var(--space-16)]"
        >
          <Link href="/contact" className="bracket-btn px-6 py-3.5 text-[10px]">
            {t("contact.button")}
          </Link>
          <a
            href={`mailto:${SITE.email}`}
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {SITE.email}
          </a>
        </div>
      </Log>
    </>
  );
}
