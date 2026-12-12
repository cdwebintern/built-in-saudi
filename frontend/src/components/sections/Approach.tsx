import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Log from "@/components/cinema/Log";

const STEPS = ["consult", "structure", "license", "launch", "operate"] as const;

// Log 03. The route, printed as a manifest: numbered gates, one line each.
export default function Approach() {
  const t = useTranslations("Story.approach");
  const steps = useTranslations("Approach.steps");

  return (
    <Log id="approach" index={4} title={t("title")} place="center">
      <div className="log-copy">
        <p>{t("text")}</p>
      </div>

      <ol className="mt-[var(--space-24)] border-t border-border/70">
        {STEPS.map((key, i) => (
          <li
            key={key}
            className="grid gap-1 border-b border-border/50 py-2.5 sm:grid-cols-[3.5rem_1fr] sm:gap-5"
          >
            <span className="u-caps pt-1 text-glow/60">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="font-body text-[15px] font-medium tracking-wide text-foreground">
                {steps(`${key}.title`)}
              </h3>
              <p className="mt-0.5 text-[13px] leading-relaxed text-muted">
                {steps(`${key}.text`)}
              </p>
            </div>
          </li>
        ))}
      </ol>

      <Link href="/contact" className="bracket-btn mt-[var(--space-24)] px-5 py-3 text-[10px]">
        {t("cta")}
      </Link>
    </Log>
  );
}
