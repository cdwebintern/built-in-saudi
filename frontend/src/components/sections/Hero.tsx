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
      className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center px-5 pt-24 pb-24 text-center"
    >
      <p className="u-caps text-accent/90">{t("kicker")}</p>

      <h1 className="cinema-title mt-7 max-w-5xl text-[clamp(20px,calc((100vw-32px)/28),44px)] text-foreground">
        {t("title")}
      </h1>

      <p className="mt-7 font-body text-sm tracking-[0.08em] text-foreground/85 sm:text-base">
        {t("subtitle")}
      </p>
      <p className="u-caps mt-3 text-muted">{t("role")}</p>

      <a href="#mission" className="bracket-btn mt-10">
        {t("cta")}
      </a>

      {/* Status line burns out once the scene has settled */}
      <p className="u-caps mt-12 text-glow/60 animate-[cine-fade-out_5s_ease-in_forwards]">
        {t("status")}
      </p>
    </section>
  );
}
