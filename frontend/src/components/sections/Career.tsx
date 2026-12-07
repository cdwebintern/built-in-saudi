import { useTranslations } from "next-intl";
import { ArrowUpRight, Building2, Clock, MapPin, ShieldCheck, Users, Zap } from "lucide-react";
import Reveal from "@/components/effects/Reveal";
import TiltCard from "@/components/ui/TiltCard";

// Applications go to a shared inbox because the site has no backend or ATS.
// When hiring volume grows, replace the mailto links with a real application flow.
const CAREERS_EMAIL = "careers@builtinsaudi.com";

const PERKS = [
  { key: "impact", Icon: Zap },
  { key: "ownership", Icon: Users },
  { key: "standards", Icon: ShieldCheck },
  { key: "growth", Icon: Building2 },
] as const;

// Single source of truth for the listing: add a role here and its copy under
// Career.roles in the message files.
const ROLES = ["advisory", "government", "operations", "finance"] as const;

const STEPS = ["apply", "meet", "decide"] as const;

function applyHref(subject: string) {
  return `mailto:${CAREERS_EMAIL}?subject=${encodeURIComponent(subject)}`;
}

export default function Career() {
  const t = useTranslations("Career");

  return (
    <>
      {/* Intro */}
      <section className="relative w-full overflow-hidden bg-background pb-20 pt-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 end-0 size-[28rem] rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-6xl px-6">
          <Reveal>
            <div className="max-w-3xl text-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-4 py-1.5 text-sm text-muted">
                <span className="size-2 rounded-full bg-glow" />
                {t("badge")}
              </span>
              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                <span className="block">{t("titleLine1")}</span>
                <span className="block text-primary">{t("titleLine2")}</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
                {t("description")}
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <a
                  href="#roles"
                  className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 font-medium text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow"
                >
                  {t("primaryCta")}
                </a>
                <a
                  href={applyHref(t("generalApplicationSubject"))}
                  className="inline-flex items-center justify-center rounded-lg border border-border bg-surface/80 px-6 py-3 font-medium text-foreground transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow"
                >
                  {t("secondaryCta")}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why join */}
      <section className="relative z-10 w-full bg-background pb-24">
        <div className="mx-auto w-full max-w-6xl px-6">
          <Reveal>
            <div className="max-w-2xl text-start">
              <p className="text-sm font-medium uppercase tracking-widest text-accent">
                {t("why.eyebrow")}
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {t("why.title")}
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PERKS.map(({ key, Icon }, i) => (
              <Reveal key={key} delay={i * 0.1} className="h-full">
                <TiltCard>
                  <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary [transform:translateZ(50px)] dark:text-glow">
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-foreground [transform:translateZ(35px)]">
                    {t(`why.items.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted [transform:translateZ(20px)]">
                    {t(`why.items.${key}.text`)}
                  </p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Open roles */}
      <section
        id="roles"
        className="relative z-10 w-full scroll-mt-20 border-y border-border bg-surface py-24"
      >
        <div className="mx-auto w-full max-w-6xl px-6">
          <Reveal>
            <div className="max-w-2xl text-start">
              <p className="text-sm font-medium uppercase tracking-widest text-accent">
                {t("roles.eyebrow")}
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {t("roles.title")}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">
                {t("roles.subtitle")}
              </p>
            </div>
          </Reveal>

          <ul className="mt-12 grid gap-4">
            {ROLES.map((key, i) => (
              <Reveal key={key} delay={i * 0.08}>
                <a
                  href={applyHref(
                    `${t("roles.applySubject")}: ${t(`roles.items.${key}.title`)}`,
                  )}
                  className="group flex flex-col gap-4 rounded-2xl border border-border bg-background p-6 transition hover:border-primary/60 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="text-start">
                    <h3 className="text-lg font-semibold text-foreground">
                      {t(`roles.items.${key}.title`)}
                    </h3>
                    <p className="mt-1 max-w-2xl leading-relaxed text-muted">
                      {t(`roles.items.${key}.summary`)}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="size-4" aria-hidden />
                        {t(`roles.items.${key}.team`)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="size-4" aria-hidden />
                        {t(`roles.items.${key}.location`)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-4" aria-hidden />
                        {t(`roles.items.${key}.type`)}
                      </span>
                    </div>
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition group-hover:border-primary/60 group-hover:text-primary sm:self-center">
                    {t("roles.applyCta")}
                    <ArrowUpRight className="size-4" aria-hidden />
                  </span>
                </a>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* Hiring process */}
      <section className="relative z-10 w-full bg-background py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="text-sm font-medium uppercase tracking-widest text-accent">
              {t("process.eyebrow")}
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("process.title")}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              {t("process.text")}
            </p>
          </Reveal>

          <Reveal delay={0.12}>
            <ol className="space-y-6">
              {STEPS.map((key, i) => (
                <li key={key} className="flex gap-4">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-sm font-semibold text-primary">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {t(`process.steps.${key}.title`)}
                    </h3>
                    <p className="mt-1 leading-relaxed text-muted">
                      {t(`process.steps.${key}.text`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Closing call to action */}
      <section className="relative z-10 w-full bg-background pb-24">
        <div className="mx-auto w-full max-w-6xl px-6">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-6 py-16 text-start sm:px-12">
              <div
                aria-hidden
                className="pointer-events-none absolute -end-20 -top-24 size-72 rounded-full bg-primary/15 blur-3xl"
              />
              <div className="relative max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {t("cta.title")}
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-muted">
                  {t("cta.text")}
                </p>
                <a
                  href={applyHref(t("generalApplicationSubject"))}
                  className="mt-8 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 font-medium text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow"
                >
                  {t("cta.button")}
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
