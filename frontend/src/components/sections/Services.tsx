import { useTranslations } from "next-intl";

const keys = [
  "strategy",
  "engineering",
  "design",
  "consulting",
  "training",
  "support",
] as const;

export default function Services() {
  const t = useTranslations("Services");

  return (
    <section id="services" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-24">
      <div className="max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-widest text-accent">
          {t("eyebrow")}
        </p>
        <h2 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
          {t("title")}
        </h2>
        <p className="mt-4 text-lg text-muted">{t("description")}</p>
      </div>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {keys.map((key, i) => (
          <article
            key={key}
            className="group rounded-2xl border border-border bg-surface p-8 transition hover:border-primary hover:bg-surface-2"
          >
            <span className="text-sm font-medium text-accent">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="mt-6 text-xl font-semibold">
              {t(`items.${key}.title`)}
            </h3>
            <p className="mt-3 text-muted">{t(`items.${key}.description`)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}