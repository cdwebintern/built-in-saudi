import { useTranslations } from "next-intl";
import Log from "@/components/cinema/Log";

const LINES = ["objective", "crew", "range"] as const;

// Log 01. A transmission rather than a marketing section: what the studio is
// for, who it works with and how far it reaches.
export default function Mission() {
  const t = useTranslations("Story.mission");

  return (
    <Log id="mission" index={1} title={t("title")} place="center">
      <div className="log-copy log-copy--caret">
        <p>{t("intro")}</p>
      </div>

      <dl className="mt-[var(--space-32)] space-y-[var(--space-24)] border-t border-border/70 pt-[var(--space-32)]">
        {LINES.map((key) => (
          <div key={key} className="grid gap-1.5 sm:grid-cols-[6.5rem_1fr] sm:gap-6">
            <dt className="u-caps pt-0.5 text-accent/90">{t(`lines.${key}.label`)}</dt>
            <dd className="log-copy">
              {t(`lines.${key}.text`)}
            </dd>
          </div>
        ))}
      </dl>
    </Log>
  );
}
