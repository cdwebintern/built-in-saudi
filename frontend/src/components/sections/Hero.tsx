import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Hero() {
  const t = useTranslations("Hero");

  return (
    <section className="relative overflow-hidden">
      {/* soft glow behind the content, a placeholder for the 3D scene later */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 end-0 h-[500px] w-[500px] rounded-full bg-glow/10 blur-3xl"
      />

      <div className="relative mx-auto grid min-h-[80vh] max-w-7xl items-center gap-12 px-6 py-24 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-4 py-1.5 text-sm text-muted">
            <span className="h-2 w-2 rounded-full bg-accent" />
            {t("badge")}
          </span>

          <h1 className="mt-6 text-5xl font-semibold leading-tight tracking-tight sm:text-6xl">
            {t("title")}
            <span className="block text-primary">{t("titleHighlight")}</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg text-muted">{t("description")}</p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Link
              href="/#contact"
              className="rounded-full bg-primary px-7 py-3 text-sm font-medium text-white transition hover:opacity-90"
            >
              {t("primaryCta")}
            </Link>
            <Link
              href="/#services"
              className="rounded-full border border-border bg-surface px-7 py-3 text-sm font-medium text-foreground transition hover:border-primary"
            >
              {t("secondaryCta")}
            </Link>
          </div>
        </div>

        {/* 3D scene mounts here later */}
        <div
          id="hero-3d"
          className="hidden aspect-square w-full rounded-3xl border border-border bg-surface/50 lg:block"
        />
      </div>
    </section>
  );
}