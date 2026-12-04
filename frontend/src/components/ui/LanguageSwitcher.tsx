"use client";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export default function LanguageSwitcher() {
  const locale = useLocale();
  const t = useTranslations("Header");
  const pathname = usePathname();
  const router = useRouter();

  const next = locale === "en" ? "ar" : "en";

  return (
    <button
      onClick={() => router.replace(pathname, { locale: next })}
      className="h-10 rounded-full border border-border bg-surface px-4 text-sm font-medium text-foreground transition hover:border-primary"
    >
      {t("language")}
    </button>
  );
}