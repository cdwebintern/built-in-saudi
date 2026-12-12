import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Log from "@/components/cinema/Log";

const SERVICES = [
  "businessSetup",
  "export",
  "advocacy",
  "countryDesks",
  "compliance",
  "fulfilment",
] as const;

// Log 03. The service manifest: what the team does, printed as a numbered
// list so it reads as part of the same transmission as the other logs.
export default function Services() {
  const t = useTranslations("Services");
  const items = useTranslations("Services.items");

  return (
    <Log id="services" index={3} title={t("title")} place="center">
      <div className="log-copy">
        <p>{t("subtitle")}</p>
      </div>

      <ul className="mt-[var(--space-32)] grid gap-x-[var(--space-32)] gap-y-[var(--space-24)] sm:grid-cols-2">
        {SERVICES.map((key, i) => (
          <li
            key={key}
            className="rounded-2xl border border-border bg-surface/90 p-5 shadow-[0_10px_25px_-5px_rgba(1,30,40,0.08)] backdrop-blur-sm transition-shadow hover:shadow-[0_20px_35px_-10px_rgba(1,30,40,0.12)]"
          >
            <p className="flex gap-3 text-sm">
              <span className="u-caps rounded-full bg-primary/10 px-2 py-1 text-primary">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="font-medium text-foreground">
                {items(`${key}.title`)}
              </span>
            </p>
            <p className="mt-1 ps-8 text-sm leading-relaxed text-muted">
              {items(`${key}.description`)}
            </p>
          </li>
        ))}
      </ul>

      <Link href="/contact" className="bracket-btn mt-[var(--space-32)] px-5 py-3 text-[10px]">
        {t("cta")}
      </Link>
    </Log>
  );
}
