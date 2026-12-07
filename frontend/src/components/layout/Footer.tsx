import { useTranslations } from "next-intl";

async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export default function Footer() {
  const t = useTranslations("Footer");

  return (
    <footer data-site-footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-8 text-sm text-muted sm:flex-row">
        <p>
          © <CurrentYear /> Built in Saudi. {t("rights")}
        </p>
      </div>
    </footer>
  );
}