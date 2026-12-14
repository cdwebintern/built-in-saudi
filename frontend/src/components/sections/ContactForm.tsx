"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

const FIELD =
  "w-full rounded-lg border border-border bg-background/70 px-5 py-4 font-body text-base text-foreground backdrop-blur-sm transition placeholder:text-muted/60 focus-visible:border-glow focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-glow/70 sm:text-lg";
const LABEL = "u-caps mb-2 block text-[10px] text-foreground/70";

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

// FormSubmit endpoint for the mailbox. The hashed string stands in for the
// address, so the raw email does not live in the code. The browser posts to it
// directly: a call from our own server is refused by FormSubmit's bot filter.
const ENDPOINT =
  "https://formsubmit.co/ajax/3c35ad3ae59e8cc9bac2ba47a1500d8b";

export default function ContactForm({ email }: { email: string }) {
  const t = useTranslations("Contact.form");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    try {
      const fullName = String(data.get("fullName") ?? "").trim();
      const email = String(data.get("email") ?? "").trim();
      const targetCountry = String(data.get("targetCountry") ?? "");
      const service = String(data.get("service") ?? "");

      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          _subject: `Website enquiry from ${fullName}`,
          _template: "table",
          _captcha: "false",
          _replyto: email,
          "Full name": fullName,
          "Corporate email": email,
          "Target destination market": targetCountry,
          "Service scope": service,
        }),
      });

      // FormSubmit answers a refused or unconfirmed form with 200 and
      // success: "false", so the body decides, not the status alone.
      const result = (await res.json().catch(() => null)) as {
        success?: string | boolean;
      } | null;
      if (
        !res.ok ||
        !result ||
        result.success === false ||
        result.success === "false"
      ) {
        throw new Error("submission failed");
      }

      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  const busy = status === "sending";

  return (
    <form onSubmit={onSubmit} className="grid gap-6">
      <div className="grid gap-6 sm:grid-cols-2">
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

      <div className="flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={busy}
          className="bracket-btn px-8 py-4 text-[11px] disabled:opacity-60"
        >
          {busy ? t("sending") : t("submit")}
        </button>
        <p className="u-caps text-[10px] leading-relaxed text-muted">{t("hint")}</p>
      </div>

      <p
        aria-live="polite"
        className={`min-h-6 text-base ${status === "error" ? "text-accent/90" : "text-muted"}`}
      >
        {status === "sent" ? t("sent") : ""}
        {status === "error" ? t("error", { email }) : ""}
      </p>
    </form>
  );
}
