"use client";

import { useActionState, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { submitEnquiry } from "@/app/actions/contact";
import { initialContactState } from "@/lib/contact";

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

export default function ContactForm({ email }: { email: string }) {
  const t = useTranslations("Contact.form");
  const locale = useLocale();

  // Controlled fields: React resets a form as soon as its action is invoked, so
  // keeping the values here means a failed send never loses what was typed.
  const [values, setValues] = useState({
    fullName: "",
    email: "",
    targetCountry: t("targetOptions.qatar"),
    service: t("serviceOptions.businessSetup"),
  });

  const [state, formAction, pending] = useActionState(
    submitEnquiry,
    initialContactState,
  );

  // React resets the form when the action starts and its fields are controlled,
  // so clear the values ourselves once the action confirms a send. Adjusting
  // state during render (rather than in an effect) is the supported pattern for
  // reacting to a new action result.
  const [lastResult, setLastResult] = useState(state);
  if (lastResult !== state) {
    setLastResult(state);
    if (state.status === "sent") {
      setValues({
        fullName: "",
        email: "",
        targetCountry: t("targetOptions.qatar"),
        service: t("serviceOptions.businessSetup"),
      });
    }
  }

  return (
    // A native form + Server Action: submits with JavaScript, still posts and
    // validates without it, and never exposes the mail credentials to the client.
    <form action={formAction} className="grid gap-6">
      <input type="hidden" name="locale" value={locale} />

      {/* Honeypot — visually absent, never focusable or announced. */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="companyWebsite">Company website</label>
        <input
          id="companyWebsite"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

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
            value={values.fullName}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                fullName: event.target.value,
              }))
            }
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
            value={values.email}
            onChange={(event) =>
              setValues((current) => ({
                ...current,
                email: event.target.value,
              }))
            }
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
          value={values.targetCountry}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              targetCountry: event.target.value,
            }))
          }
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
          value={values.service}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              service: event.target.value,
            }))
          }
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
          disabled={pending}
          className="bracket-btn px-8 py-4 text-[11px] disabled:opacity-60"
        >
          {pending ? t("sending") : t("submit")}
        </button>
        <p className="u-caps text-[10px] leading-relaxed text-muted">{t("hint")}</p>
      </div>

      <p
        aria-live="polite"
        className={`min-h-6 text-base ${state.status === "error" ? "text-accent/90" : "text-muted"}`}
      >
        {!pending && state.status === "sent" ? t("sent") : ""}
        {!pending && state.status === "error" ? t("error", { email }) : ""}
      </p>
    </form>
  );
}
