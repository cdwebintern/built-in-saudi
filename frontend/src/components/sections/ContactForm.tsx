"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";

const FIELD =
  "w-full border border-border/70 bg-background/40 px-4 py-3 font-body text-base text-foreground backdrop-blur-sm transition placeholder:text-muted/60 focus-visible:border-glow focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-glow/70 md:text-sm";
const LABEL = "u-caps mb-2 block text-[9px] text-muted";

export default function ContactForm({ email }: { email: string }) {
  const t = useTranslations("Contact.form");
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const from = String(data.get("email") ?? "").trim();
    const company = String(data.get("company") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();

    const subject = `Website enquiry from ${name}`;
    const body = [
      `Name: ${name}`,
      `Email: ${from}`,
      company ? `Company: ${company}` : null,
      "",
      message,
    ]
      .filter((line) => line !== null)
      .join("\n");

    setSent(true);
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={LABEL}>
            {t("name")}
          </label>
          <input
            id="name"
            name="name"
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
        <label htmlFor="company" className={LABEL}>
          {t("company")}
        </label>
        <input
          id="company"
          name="company"
          type="text"
          autoComplete="organization"
          placeholder={t("companyPlaceholder")}
          className={FIELD}
        />
      </div>

      <div>
        <label htmlFor="message" className={LABEL}>
          {t("message")}
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder={t("messagePlaceholder")}
          className={`${FIELD} resize-y`}
        />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="bracket-btn px-6 py-3.5 text-[10px]">
          {t("submit")}
        </button>
        <p className="u-caps text-[9px] leading-relaxed text-muted">{t("hint")}</p>
      </div>

      <p aria-live="polite" className="min-h-5 text-sm text-muted">
        {sent ? t("sent") : ""}
      </p>
    </form>
  );
}
