import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import AboutStage from "@/components/three/AboutStage";
import CinemaChrome from "@/components/cinema/CinemaChrome";
import Log from "@/components/cinema/Log";
import { SITE } from "@/lib/site";

const STATS = ["desks", "centres", "continents", "team"] as const;
const PRINCIPLES = ["mission", "vision"] as const;
const TEAM = ["support", "office", "experts"] as const;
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
        className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center px-5 pt-24 pb-24 text-center"
      >
        <p className="u-caps text-accent/90">{t("badge")}</p>

        <h1 className="cinema-title mt-7 max-w-5xl text-[clamp(20px,calc((100vw-32px)/24),44px)] text-foreground">
          <span className="block">{t("titleLine1")}</span>
          <span className="block">{t("titleLine2")}</span>
        </h1>

        <p className="mt-7 max-w-[34em] font-body text-sm tracking-[0.08em] text-foreground/85 sm:text-base">
          {t("description")}
        </p>

        <div className="mt-10 flex flex-col items-center gap-5 sm:flex-row">
          <Link href="/contact" className="bracket-btn">
            {t("primaryCta")}
          </Link>
          <Link
            href="/#base"
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {t("secondaryCta")}
          </Link>
        </div>
      </section>

      {/* Log 01 — who we are, plus the numbers as a readout */}
      <Log id="story" index={1} count={4} title={t("story.title")}>
        <div className="log-copy log-copy--caret">
          <p>{t("story.text")}</p>
        </div>

        <dl className="mt-6 border-t border-border/70">
          {PRINCIPLES.map((key) => (
            <div
              key={key}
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

        <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden border-y border-border/70 bg-border/40 sm:grid-cols-4">
          {STATS.map((key) => (
            <div key={key} className="bg-background/40 px-4 py-5 backdrop-blur-sm">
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
      <Log id="team" index={2} count={4} title={t("team.title")}>
        <div className="log-copy">
          <p>{t("team.text")}</p>
        </div>

        <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {TEAM.map((key, i) => (
            <li key={key} className="border-t border-border/50 pt-3">
              <p className="flex gap-3 text-sm">
                <span className="u-caps pt-0.5 text-glow/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-foreground">
                  {t(`team.roles.${key}.title`)}
                </span>
              </p>
              <p className="mt-1 ps-8 text-sm leading-relaxed text-muted">
                {t(`team.roles.${key}.text`)}
              </p>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 03 — the principles, printed as a manifest */}
      <Log id="values" index={3} count={4} title={t("values.title")}>
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {VALUES.map((key, i) => (
            <li key={key} className="border-t border-border/50 pt-3">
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
      </Log>

      {/* Log 04 — the handover */}
      <Log id="contact" index={4} count={4} title={t("cta.title")} align="center">
        <div className="log-copy log-copy--caret mx-auto max-w-[32em]">
          <p>{t("cta.text")}</p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-5">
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
