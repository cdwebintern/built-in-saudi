import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import AboutStage from "@/components/three/AboutStage";
import CinemaChrome from "@/components/cinema/CinemaChrome";
import Log from "@/components/cinema/Log";
import { SITE } from "@/lib/site";
import { reveal } from "@/lib/reveal";

const STATS = ["desks", "centres", "continents", "team"] as const;
const PRINCIPLES = ["mission", "vision"] as const;
const TEAM = [
  { key: "layla", image: "/images/team/layla.jpg" },
  { key: "omar", image: "/images/team/omar.jpg" },
  { key: "sara", image: "/images/team/sara.jpg" },
  { key: "yusuf", image: "/images/team/yusuf.jpg" },
] as const;
const VALUES = ["setup", "export", "advocacy", "support"] as const;

// The about route is the same night shoot as the home page: an opening title
// card over the monument, then logs 01–03 read as mission transmissions.
export default function About() {
  const t = useTranslations("About");
  const story = useTranslations("Story");

  const chapters = [
    { id: "beginning", label: t("chapters.opening") },
    { id: "story", label: t("chapters.story") },
    { id: "team", label: t("chapters.team") },
    { id: "values", label: t("chapters.values") },
    { id: "contact", label: t("chapters.contact") },
  ];

  return (
    <>
      <AboutStage />
      <CinemaChrome
        chapters={chapters}
        hint={story("hint")}
        current="about"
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
          <Link href="/contact" className="bracket-btn">
            {t("primaryCta")}
          </Link>
          <Link
            href="/#services"
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {t("secondaryCta")}
          </Link>
        </div>
      </section>

      {/* Log 01 — who we are, plus the numbers as a readout */}
      <Log id="story" title={t("story.title")}>
        <div className="log-copy log-copy--caret" {...reveal()}>
          <p>{t("story.text")}</p>
        </div>

        <dl className="mt-[var(--space-24)] border-t border-border/70">
          {PRINCIPLES.map((key, i) => (
            <div
              key={key}
              {...reveal(i * 60)}
              className="grid gap-1 border-b border-border/50 py-2.5 sm:grid-cols-[7rem_1fr] sm:gap-5"
            >
              <dt className="u-caps pt-1 text-accent/90">
                {t(`story.${key}.title`)}
              </dt>
              <dd className="text-[13px] leading-relaxed text-muted sm:text-sm">
                {t(`story.${key}.text`)}
              </dd>
            </div>
          ))}
        </dl>

        <dl className="mt-[var(--space-32)] grid grid-cols-2 gap-px overflow-hidden border-y border-border/70 bg-border/40 sm:grid-cols-4">
          {STATS.map((key, i) => (
            <div
              key={key}
              {...reveal(i * 60)}
              className="bg-background/40 px-4 py-5 backdrop-blur-sm"
            >
              <dd className="font-display text-2xl leading-none text-foreground sm:text-3xl">
                {t(`stats.${key}.value`)}
              </dd>
              <dt className="u-caps mt-3 text-[9px] leading-relaxed text-muted">
                {t(`stats.${key}.label`)}
              </dt>
            </div>
          ))}
        </dl>
      </Log>

      {/* Log 02 — the crew behind the desks */}
      <Log id="team" title={t("team.title")}>
        <div className="log-copy" {...reveal()}>
          <p>{t("team.text")}</p>
        </div>

        <ul className="mt-[var(--space-32)] grid gap-x-[var(--space-32)] gap-y-[var(--space-32)] sm:grid-cols-2">
          {TEAM.map(({ key, image }, i) => (
            <li
              key={key}
              {...reveal(i * 70)}
              className="group border-t border-border/50 pt-3"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface/40">
                <Image
                  src={image}
                  alt={t(`team.people.${key}.name`)}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover object-top opacity-90 grayscale-[35%] transition duration-700 group-hover:opacity-100 group-hover:grayscale-0"
                />
                <span className="u-caps absolute start-3 top-3 text-[9px] text-glow/70">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="mt-3 font-display text-lg leading-snug text-foreground">
                {t(`team.people.${key}.name`)}
              </p>
              <p className="u-caps mt-2 text-[9px] text-accent/90">
                {t(`team.people.${key}.role`)}
              </p>
              <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                {t(`team.people.${key}.desk`)}
              </p>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 03 — the setup desk: the offer, then the four services */}
      <Log id="values" title={t("values.title")}>
        <p className="u-caps text-accent/90">{t("values.eyebrow")}</p>

        <div className="log-copy mt-[var(--space-16)]" {...reveal()}>
          <p>{t("values.intro")}</p>
        </div>

        <ul className="mt-[var(--space-32)] grid gap-x-[var(--space-32)] gap-y-[var(--space-24)] sm:grid-cols-2">
          {VALUES.map((key, i) => (
            <li
              key={key}
              {...reveal(i * 60)}
              className="border-t border-border/50 pt-3"
            >
              <p className="flex gap-3 text-sm">
                <span className="u-caps pt-0.5 text-glow/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-foreground">
                  {t(`values.items.${key}.title`)}
                </span>
              </p>
              <p className="mt-1 ps-8 text-sm leading-relaxed text-muted">
                {t(`values.items.${key}.text`)}
              </p>
            </li>
          ))}
        </ul>

        <Link
          href="/contact"
          {...reveal(80)}
          className="bracket-btn mt-[var(--space-32)] inline-flex px-5 py-3 text-[10px]"
        >
          {t("values.cta")}
        </Link>
      </Log>

      {/* Log 04 — the handover */}
      <Log id="contact" title={t("cta.title")} align="center">
        <div
          {...reveal()}
          className="mt-[var(--space-32)] flex flex-col items-center gap-[var(--space-16)]"
        >
          <Link href="/contact" className="bracket-btn px-6 py-3.5 text-[10px]">
            {t("cta.button")}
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
