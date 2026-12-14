"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

const FIELD =
  "w-full border border-border/70 bg-background/40 px-4 py-3 font-body text-base text-foreground backdrop-blur-sm transition placeholder:text-muted/60 focus-visible:border-glow focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-glow/70 md:text-sm";
const LABEL = "u-caps mb-2 block text-[9px] text-muted";

const TARGETS = [
  "qatar",
  "saudi",
  "oman",
  "unitedKingdom",
  "canada",
  "india",
  "other",
] as const;

const SERVICES = [
  "businessSetup",
  "licensingProcess",
  "internationalTradeSupport",
  "businessMapping",
  "countryEntryStrategy",
  "virtualBusinessNetwork",
  "businessIntelligence",
  "globalExhibitionPass",
  "samplePrototype",
  "corporateProfiling",
  "corporateTradeAmbassador",
  "meetingTradeAmbassador",
  "fullTurnkey",
] as const;

type Status = "idle" | "sending" | "sent" | "error";

export default function ContactForm({ email }: { email: string }) {
  const t = useTranslations("Contact.form");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: String(data.get("fullName") ?? ""),
          email: String(data.get("email") ?? ""),
          targetCountry: String(data.get("targetCountry") ?? ""),
          service: String(data.get("service") ?? ""),
        }),
      });

      if (!res.ok) throw new Error("submission failed");

      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const busy = status === "sending";

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fullName" className={LABEL}>
            {t("name")}
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            placeholder={t("namePlaceholder")}
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor="email" className={LABEL}>
            {t("email")}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={t("emailPlaceholder")}
            className={FIELD}
          />
        </div>
      </div>

      <div>
        <label htmlFor="targetCountry" className={LABEL}>
          {t("targetCountry")}
        </label>
        <select
          id="targetCountry"
          name="targetCountry"
          className={FIELD}
          defaultValue={t("targetOptions.qatar")}
        >
          {TARGETS.map((key) => (
            <option key={key} value={t(`targetOptions.${key}`)}>
              {t(`targetOptions.${key}`)}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="service" className={LABEL}>
          {t("service")}
        </label>
        <select
          id="service"
          name="service"
          className={FIELD}
          defaultValue={t("serviceOptions.businessSetup")}
        >
          {SERVICES.map((key) => (
            <option key={key} value={t(`serviceOptions.${key}`)}>
              {t(`serviceOptions.${key}`)}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={busy}
          className="bracket-btn px-6 py-3.5 text-[10px] disabled:opacity-60"
        >
          {busy ? t("sending") : t("submit")}
        </button>
        <p className="u-caps text-[9px] leading-relaxed text-muted">{t("hint")}</p>
      </div>

      <p
        aria-live="polite"
        className={`min-h-5 text-sm ${status === "error" ? "text-accent/90" : "text-muted"}`}
      >
        {status === "sent" ? t("sent") : ""}
        {status === "error" ? t("error", { email }) : ""}
      </p>
    </form>
  );
}
