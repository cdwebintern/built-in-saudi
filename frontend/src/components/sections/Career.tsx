import { useTranslations } from "next-intl";
import Backdrop from "@/components/cinema/Backdrop";
import CinemaChrome from "@/components/cinema/CinemaChrome";
import Log from "@/components/cinema/Log";

// Applications go to a shared inbox because the site has no backend or ATS.
// When hiring volume grows, replace the mailto links with a real application flow.
const CAREERS_EMAIL = "careers@builtinsaudi.com";

const PERKS = ["impact", "ownership", "standards", "growth"] as const;

// Single source of truth for the listing: add a role here and its copy under
// Career.roles in the message files.
const ROLES = ["advisory", "government", "operations", "finance"] as const;

const STEPS = ["apply", "meet", "decide"] as const;

function applyHref(subject: string) {
  return `mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

// The career route follows the same night shoot as the rest of the site: an
// opening title card over the dusk landscape, then logs 01–04.
export default function Career() {
  const t = useTranslations("Career");
  const story = useTranslations("Story");

  const chapters = [
    { id: "beginning", label: t("chapters.opening") },
    { id: "why", label: t("chapters.why") },
    { id: "roles", label: t("chapters.roles") },
    { id: "process", label: t("chapters.process") },
    { id: "apply", label: t("chapters.apply") },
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
        current="career"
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
          <a href="#roles" className="bracket-btn">
            {t("primaryCta")}
          </a>
          <a
            href={applyHref(t("generalApplicationSubject"))}
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {t("secondaryCta")}
          </a>
        </div>
      </section>

      {/* Log 01 — why join, printed as a manifest */}
      <Log id="why" index={1} count={4} title={t("why.title")}>
        <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {PERKS.map((key, i) => (
            <li key={key} className="border-t border-border/50 pt-3">
              <p className="flex gap-3 text-sm">
                <span className="u-caps pt-0.5 text-glow/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-foreground">
                  {t(`why.items.${key}.title`)}
                </span>
              </p>
              <p className="mt-1 ps-8 text-sm leading-relaxed text-muted">
                {t(`why.items.${key}.text`)}
              </p>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 02 — open roles */}
      <Log id="roles" index={2} count={4} title={t("roles.title")}>
        <div className="log-copy">
          <p>{t("roles.subtitle")}</p>
        </div>

        <ul className="mt-6 border-t border-border/70">
          {ROLES.map((key) => (
            <li key={key} className="border-b border-border/50">
              <a
                href={applyHref(
                  `${t("roles.applySubject")}: ${t(`roles.items.${key}.title`)}`,
                )}
                className="group grid gap-2 py-4 transition-colors hover:text-glow focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-glow"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-body text-[15px] font-medium tracking-wide text-foreground transition-colors group-hover:text-glow">
                    {t(`roles.items.${key}.title`)}
                  </h3>
                  <span className="u-caps text-[9px] text-glow/70 transition-colors group-hover:text-glow">
                    {t("roles.applyCta")} →
                  </span>
                </div>
                <p className="max-w-[34em] text-[13px] leading-relaxed text-muted">
                  {t(`roles.items.${key}.summary`)}
                </p>
                <p className="u-caps text-[9px] text-foreground/45">
                  {t(`roles.items.${key}.team`)} ·{" "}
                  {t(`roles.items.${key}.location`)} ·{" "}
                  {t(`roles.items.${key}.type`)}
                </p>
              </a>
            </li>
          ))}
        </ul>
      </Log>

      {/* Log 03 — how we hire */}
      <Log id="process" index={3} count={4} title={t("process.title")}>
        <div className="log-copy log-copy--caret">
          <p>{t("process.text")}</p>
        </div>

        <ol className="mt-6 border-t border-border/70">
          {STEPS.map((key, i) => (
            <li
              key={key}
              className="grid gap-1 border-b border-border/50 py-2.5 sm:grid-cols-[3.5rem_1fr] sm:gap-5"
            >
              <span className="u-caps pt-1 text-glow/60">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-body text-[15px] font-medium tracking-wide text-foreground">
                  {t(`process.steps.${key}.title`)}
                </h3>
                <p className="mt-0.5 text-[13px] leading-relaxed text-muted">
                  {t(`process.steps.${key}.text`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Log>

      {/* Log 04 — the handover */}
      <Log id="apply" index={4} count={4} title={t("cta.title")} align="center">
        <div className="log-copy log-copy--caret mx-auto max-w-[32em]">
          <p>{t("cta.text")}</p>
        </div>

        <div className="mt-10 flex flex-col items-center gap-5">
          <a
            href={applyHref(t("generalApplicationSubject"))}
            className="bracket-btn px-6 py-3.5 text-[10px]"
          >
            {t("cta.button")}
          </a>
          <a
            href={`mailto:${CAREERS_EMAIL}`}
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {CAREERS_EMAIL}
          </a>
        </div>
      </Log>
    </>
  );
}
