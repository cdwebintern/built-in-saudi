import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import JourneyStage from "@/components/three/JourneyStage";
import JourneyNav from "@/components/three/JourneyNav";
import Reveal from "@/components/effects/Reveal";

const SCENES = ["market", "process", "ready"] as const;

// Same container for every scene, so the left edge always lines up.
// pt-16 = header height, so the text is centered in the visible area.
const PANEL = "mx-auto flex min-h-svh w-full max-w-6xl items-center px-6 pt-16";

export default function Hero() {
  const t = useTranslations("Hero");
  const j = useTranslations("Journey");

  return (
   
<section className="relative -mt-16 w-full bg-background text-foreground">
      <JourneyStage />
      <JourneyNav
        ariaLabel={j("navLabel")}
        hint={j("hint")}
        labels={[j("nav.start"), ...SCENES.map((key) => j(`nav.${key}`))]}
      />

      {/* Text panels scroll over the fixed stage */}
      <div className="relative z-10">
        {/* Scene 0: hero */}
        <div className={PANEL}>
          <div className="max-w-3xl py-16 text-start">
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
              <Link
                href="/#contact"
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

        {/* Scenes 1-3 */}
        {SCENES.map((key) => (
          <div key={key} className={PANEL}>
            <Reveal className="max-w-xl py-16 text-start">
              <p className="text-sm font-medium uppercase tracking-widest text-accent">
                {j(`scenes.${key}.label`)}
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {j(`scenes.${key}.title`)}
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-muted">
                {j(`scenes.${key}.text`)}
              </p>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}