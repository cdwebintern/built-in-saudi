import { useTranslations } from "next-intl";
import { Handshake, MapPin, ShieldCheck, Zap } from "lucide-react";
import { Link } from "@/i18n/navigation";
import AboutStage from "@/components/three/AboutStage";
import Reveal from "@/components/effects/Reveal";
import TiltCard from "@/components/ui/TiltCard";

const STATS = ["launched", "sectors", "approval", "partners"] as const;

const VALUES = [
  { key: "local", Icon: MapPin },
  { key: "momentum", Icon: Zap },
  { key: "transparency", Icon: ShieldCheck },
  { key: "partnership", Icon: Handshake },
] as const;

export default function About() {
  const t = useTranslations("About");

  return (
    <>
      {/* 3D hero */}
      <section className="relative isolate min-h-[92svh] w-full overflow-hidden bg-background">
        <AboutStage />

        <div className="relative z-10 mx-auto flex min-h-[92svh] w-full max-w-6xl items-center px-6 pt-16">
          <div className="max-w-2xl py-20 text-start">
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-4 py-1.5 text-sm text-muted">
              <span className="size-2 rounded-full bg-glow" />
              {t("badge")}
            </span>

            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              <span className="block">{t("titleLine1")}</span>
              <span className="block text-primary">{t("titleLine2")}</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              {t("description")}
            </p>

            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 font-medium text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow"
              >
                {t("primaryCta")}
              </Link>
              <Link
                href="/#services"
                className="inline-flex items-center justify-center rounded-lg border border-border bg-surface/80 px-6 py-3 font-medium text-foreground transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow"
              >
                {t("secondaryCta")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Numbers */}
      <section className="relative z-10 w-full border-y border-border bg-surface">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-px bg-border sm:grid-cols-4">
          {STATS.map((key, i) => (
            <Reveal key={key} delay={i * 0.08} className="bg-surface">
              <div className="px-6 py-10 text-start">
                <p className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                  {t(`stats.${key}.value`)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t(`stats.${key}.label`)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Who we are */}
      <section className="relative z-10 w-full bg-background py-24">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <p className="text-sm font-medium uppercase tracking-widest text-accent">
              {t("story.eyebrow")}
            </p>
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("story.title")}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              {t("story.text")}
            </p>
          </Reveal>

          <div className="grid gap-6">
            {(["mission", "vision"] as const).map((key, i) => (
              <Reveal key={key} delay={i * 0.12} className="h-full">
                <TiltCard>
                  <h3 className="text-xl font-semibold text-foreground [transform:translateZ(35px)]">
                    {t(`story.${key}.title`)}
                  </h3>
                  <p className="mt-2 leading-relaxed text-muted [transform:translateZ(20px)]">
                    {t(`story.${key}.text`)}
                  </p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="relative z-10 w-full bg-background pb-24">
        <div className="mx-auto w-full max-w-6xl px-6">
          <Reveal>
            <div className="max-w-2xl text-start">
              <p className="text-sm font-medium uppercase tracking-widest text-accent">
                {t("values.eyebrow")}
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {t("values.title")}
              </h2>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ key, Icon }, i) => (
              <Reveal key={key} delay={i * 0.1} className="h-full">
                <TiltCard>
                  <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary [transform:translateZ(50px)] dark:text-glow">
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-foreground [transform:translateZ(35px)]">
                    {t(`values.items.${key}.title`)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted [transform:translateZ(20px)]">
                    {t(`values.items.${key}.text`)}
                  </p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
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
                <Link
                  href="/contact"
                  className="mt-8 inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 font-medium text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow"
                >
                  {t("cta.button")}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
