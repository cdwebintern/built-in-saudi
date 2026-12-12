import Image from "next/image";
import { useTranslations } from "next-intl";
import Backdrop from "@/components/cinema/Backdrop";
import CinemaChrome from "@/components/cinema/CinemaChrome";
import Log from "@/components/cinema/Log";
import { SITE } from "@/lib/site";

type Fact = { label: string; value: string };
type Project = { key: string; name: string; location: string; note: string };

// Photography lives in /public/images/country-desk. Replace a file, keep the
// name, and the layout stays intact.
const PROJECT_IMAGES: Record<string, string> = {
  neom: "/images/country-desk/project-neom.webp",
  redSea: "/images/country-desk/project-red-sea.webp",
  qiddiya: "/images/country-desk/project-qiddiya.webp",
  diriyah: "/images/country-desk/project-diriyah.webp",
  kingSalmanPark: "/images/country-desk/project-king-salman-park.webp",
};

// The country desk route follows the same night shoot as the rest of the site:
// an opening title card over the dusk landscape, then the Saudi market profile
// and its giga-projects before the handover.
export default function CountryDesk() {
  const t = useTranslations("CountryDesk");
  const story = useTranslations("Story");
  const facts = t.raw("saudi.facts") as Fact[];
  const sectors = t.raw("sectors.items") as string[];
  const projects = t.raw("projects.items") as Project[];

  const chapters = [
    { id: "beginning", label: t("chapters.opening") },
    { id: "saudi", label: t("chapters.saudi") },
    { id: "sectors", label: t("chapters.sectors") },
    { id: "projects", label: t("chapters.projects") },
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
        className="section flex flex-col items-center justify-center text-center md:min-h-dvh"
      >
        <p className="u-caps text-accent/90">{t("badge")}</p>

        <h1 className="cinema-title mt-[var(--space-24)] max-w-5xl text-[clamp(20px,calc((100vw-32px)/24),44px)] text-foreground">
          <span className="block">{t("titleLine1")}</span>
          <span className="block">{t("titleLine2")}</span>
        </h1>

        <p className="section-desc mt-[var(--space-24)] max-w-[34em]">{t("description")}</p>

        <div className="mt-[var(--space-32)] flex flex-col items-center gap-[var(--space-16)] sm:flex-row">
          <a href="#saudi" className="bracket-btn">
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

      {/* Log 01 — the Saudi market profile */}
      <Log id="saudi" index={1} count={4} title={t("saudi.title")} wide>
        <p className="u-caps text-accent/90">{t("saudi.eyebrow")}</p>

        <div className="mt-[var(--space-24)] grid gap-[var(--space-32)] md:grid-cols-[1.05fr_0.95fr] md:items-start">
          <div className="log-copy">
            <p>{t("saudi.lead")}</p>
            <p>{t("saudi.body")}</p>
          </div>

          <figure className="group relative overflow-hidden border border-border/60 bg-surface/40">
            <div className="relative aspect-4/3 w-full">
              <Image
                src="/images/country-desk/saudi-map.webp"
                alt={t("saudi.imageAlt")}
                fill
                sizes="(min-width: 768px) 40vw, 100vw"
                className="object-cover transition duration-700 group-hover:scale-[1.03]"
              />
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/40 via-transparent to-transparent"
            />
            <span className="u-caps absolute start-3 top-3 text-[9px] text-glow/70">
              {t("saudi.imageLabel")}
            </span>
          </figure>
        </div>

        <dl className="mt-[var(--space-32)] grid grid-cols-2 gap-x-[var(--space-24)] gap-y-[var(--space-24)] border-t border-border/60 pt-[var(--space-24)] sm:grid-cols-4">
          {facts.map((fact) => (
            <div key={fact.label}>
              <dt className="u-caps text-[9px] text-muted">{fact.label}</dt>
              <dd className="mt-2 font-display text-lg leading-snug text-foreground">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </Log>

      {/* Log 02 — the investment sectors */}
      <Log id="sectors" index={2} count={4} title={t("sectors.title")} wide>
        <div className="log-copy log-copy--caret">
          <p>{t("sectors.intro")}</p>
        </div>

        <ul className="mt-[var(--space-32)] grid gap-x-[var(--space-32)] gap-y-[var(--space-24)] sm:grid-cols-2 lg:grid-cols-3">
          {sectors.map((sector, i) => (
            <li key={sector} className="border-t border-border/50 pt-3">
              <p className="flex gap-3 text-sm">
                <span className="u-caps pt-0.5 text-glow/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-foreground">{sector}</span>
              </p>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 03 — the giga-projects */}
      <Log id="projects" index={3} count={4} title={t("projects.title")} wide>
        <div className="log-copy">
          <p>{t("projects.intro")}</p>
        </div>

        <ul className="mt-[var(--space-32)] grid gap-x-[var(--space-32)] gap-y-[var(--space-48)] sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <li key={project.key} className="group border-t border-border/50 pt-3">
              <div className="relative aspect-4/3 w-full overflow-hidden bg-surface/40">
                <Image
                  src={PROJECT_IMAGES[project.key]}
                  alt={t("projects.imageAlt", { project: project.name })}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw"
                  className="object-cover opacity-90 transition duration-700 group-hover:scale-[1.03] group-hover:opacity-100"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent"
                />
                <span className="u-caps absolute start-3 top-3 text-[9px] text-glow/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>

              <h3 className="mt-3 font-display text-lg leading-snug text-foreground transition-colors group-hover:text-accent">
                {project.name}
              </h3>
              <p className="u-caps mt-2 text-[9px] text-accent/90">
                {project.location}
              </p>
              <p className="mt-2 text-[13px] leading-relaxed text-muted">
                {project.note}
              </p>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 04 — the handover */}
      <Log id="start" index={4} count={4} title={t("start.title")} align="center">
        <div className="log-copy log-copy--caret mx-auto max-w-[32em]">
          <p>{t("start.text")}</p>
        </div>

        <div className="mt-[var(--space-32)] flex flex-col items-center gap-[var(--space-16)]">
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
