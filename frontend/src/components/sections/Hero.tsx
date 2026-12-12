import { useTranslations } from "next-intl";

// Scene 00. The globe is the whole visual, so this is a title card: no cards,
// no buttons competing with the landscape, just the film's opening credits.
export default function Hero() {
  const t = useTranslations("Story.opening");

  return (
    <section
      id="beginning"
      data-hero
      data-chapter="beginning"
      className="section flex flex-col items-center justify-center text-center md:min-h-dvh"
    >
      <p className="u-caps text-accent/90">{t("kicker")}</p>

      <h1 className="cinema-title mt-[var(--space-24)] max-w-5xl text-[clamp(20px,calc((100vw-32px)/28),44px)] text-foreground">
        {t("title")}
      </h1>

      <p className="section-desc mt-[var(--space-24)]">
        {t("subtitle")}
      </p>
      <p className="u-caps mt-[var(--space-16)] text-muted">{t("role")}</p>

      <a href="#mission" className="bracket-btn mt-[var(--space-32)]">
        {t("cta")}
      </a>

      {/* Status line burns out once the scene has settled */}
      <p className="u-caps mt-[var(--space-48)] text-glow/60 animate-[cine-fade-out_5s_ease-in_forwards]">
        {t("status")}
      </p>
    </section>
  );
}
