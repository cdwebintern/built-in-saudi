import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import ParticleSceneLoader from "@/components/three/ParticleSceneLoader";

export default function Hero() {
  const t = useTranslations("Hero");

  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] w-full items-center overflow-hidden">
      {/* Particle background: fills the whole section, sits behind, ignores clicks */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(to_bottom,black_70%,transparent)]"
      >
        <ParticleSceneLoader />
      </div>

      {/* Content (this is the only part that should be width-limited) */}
      <div className="mx-auto w-full max-w-6xl px-6 py-24 lg:py-32">
        <div className="max-w-3xl text-start">
          {/* <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/60 px-4 py-1.5 text-sm text-muted backdrop-blur">
            {/* <span className="size-2 rounded-full bg-glow" />
            {t("badge")}
          </span> */} 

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
              className="inline-flex items-center justify-center rounded-lg border border-border bg-surface/60 px-6 py-3 font-medium text-foreground backdrop-blur transition hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-glow"
            >
              {t("secondaryCta")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}