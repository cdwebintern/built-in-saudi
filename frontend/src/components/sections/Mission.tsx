import { useTranslations } from "next-intl";
import Log from "@/components/cinema/Log";

const LINES = ["objective", "crew", "range"] as const;

// Log 01. A transmission rather than a marketing section: what the studio is
// for, who it works with and how far it reaches.
export default function Mission() {
  const t = useTranslations("Story.mission");

  return (
    <Log id="mission" index={1} title={t("title")}>
      <div className="log-copy log-copy--caret">
        <p>{t("intro")}</p>
      </div>

      <dl className="mt-10 space-y-6 border-t border-border/70 pt-8">
        {LINES.map((key) => (
          <div key={key} className="grid gap-1.5 sm:grid-cols-[6.5rem_1fr] sm:gap-6">
            <dt className="u-caps pt-0.5 text-accent/90">{t(`lines.${key}.label`)}</dt>
            <dd className="log-copy text-[clamp(14px,1.35vw,18px)]">
              {t(`lines.${key}.text`)}
            </dd>
          </div>
        ))}
      </dl>
    </Log>
  );
}
