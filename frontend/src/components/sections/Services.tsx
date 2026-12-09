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
    <Log id="services" index={3} title={t("title")}>
      <div className="log-copy">
        <p>{t("subtitle")}</p>
      </div>

      <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {SERVICES.map((key, i) => (
          <li key={key} className="border-t border-border/50 pt-3">
            <p className="flex gap-3 text-sm">
              <span className="u-caps pt-0.5 text-glow/50">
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

      <Link href="/contact" className="bracket-btn mt-8 px-5 py-3 text-[10px]">
        {t("cta")}
      </Link>
    </Log>
  );
}
