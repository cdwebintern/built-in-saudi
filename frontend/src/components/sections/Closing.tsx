import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Log from "@/components/cinema/Log";
import { SITE } from "@/lib/site";

const LINES = ["base", "range", "mode"] as const;

const MODULES = [
  "businessSetup",
  "export",
  "advocacy",
  "countryDesks",
  "compliance",
  "fulfilment",
] as const;

// Logs 05 and 06. The base manifest, then the handover: one conversation, one
// inbox, no form funnel between the visitor and a person.
export default function Closing() {
  const t = useTranslations("Story.base");
  const c = useTranslations("Story.contact");
  const modules = useTranslations("Services.items");
  const contactParagraphs = c.raw("text") as string[];

  return (
    <>
      <Log id="base" index={5} title={t("title")} place="center">
        <dl className="space-y-[var(--space-16)] border-t border-border/70 pt-[var(--space-24)]">
          {LINES.map((key) => (
            <div key={key} className="grid gap-1 sm:grid-cols-[5.5rem_1fr] sm:gap-5">
              <dt className="u-caps pt-0.5 text-accent/90">{t(`lines.${key}.label`)}</dt>
              <dd className="log-copy">
                {t(`lines.${key}.text`)}
              </dd>
            </div>
          ))}
        </dl>

        <h3 className="u-caps mt-[var(--space-32)] text-glow/70">{t("modulesTitle")}</h3>
        <ul className="mt-[var(--space-16)] grid gap-x-[var(--space-32)] gap-y-[var(--space-24)] sm:grid-cols-2">
          {MODULES.map((key, i) => (
            <li key={key} className="border-t border-border/50 pt-3">
              <p className="flex gap-3 text-sm">
                <span className="u-caps pt-0.5 text-glow/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-medium text-foreground">
                  {modules(`${key}.title`)}
                </span>
              </p>
              <p className="mt-1 ps-8 text-sm leading-relaxed text-muted">
                {modules(`${key}.description`)}
              </p>
            </li>
          ))}
        </ul>
      </Log>

      <Log id="contact" index={6} title={c("title")} align="center">
        <div className="log-copy log-copy--caret mx-auto max-w-[32em]">
          {contactParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-[var(--space-32)] flex flex-col items-center gap-[var(--space-16)]">
          <a
            href={`mailto:${SITE.email}`}
            className="bracket-btn px-6 py-3.5 text-[10px]"
          >
            {c("email")}
          </a>
          <Link
            href="/contact"
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {c("form")}
          </Link>
          <p className="u-caps text-[9px] text-foreground/45">{c("response")}</p>
        </div>
      </Log>
    </>
  );
}
