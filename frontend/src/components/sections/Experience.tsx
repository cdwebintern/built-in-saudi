import { useTranslations } from "next-intl";
import Log from "@/components/cinema/Log";

const STATS = ["desks", "centres", "continents"] as const;

// Log 02. Centered over the map: the market case reads like a briefing, with
// three numbers that stay legible against the particle field.
export default function Experience() {
  const t = useTranslations("Story.experience");
  const stats = useTranslations("WhySaudi.stats");
  const paragraphs = t.raw("text") as string[];

  return (
    <Log id="experience" index={2} title={t("title")} align="center">
      <div className="log-copy log-copy--caret">
        {paragraphs.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <dl className="mt-[var(--space-32)] grid gap-px overflow-hidden border-y border-border/70 bg-border/40 sm:grid-cols-3">
        {STATS.map((key) => (
          <div key={key} className="bg-background/40 px-4 py-6 backdrop-blur-sm">
            <dd className="font-display text-3xl leading-none text-foreground">
              {stats(`${key}.value`)}
            </dd>
            <dt className="u-caps mt-3 text-[9px] leading-relaxed text-muted">
              {stats(`${key}.label`)}
            </dt>
          </div>
        ))}
      </dl>
    </Log>
  );
}
