import { useTranslations } from "next-intl";
import { SITE } from "@/lib/site";
import SocialLinks from "@/components/ui/SocialLinks";
import StudioMark from "@/components/ui/StudioMark";

async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

export default function Footer() {
  const t = useTranslations("Footer");

  return (
    <footer data-site-footer className="mt-6 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-muted">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <p>
              © <CurrentYear /> {SITE.name}. {t("rights")}
            </p>

            <SocialLinks label={t("social")} />
          </div>

          <div className="flex items-center gap-4">
            <a
              href={`mailto:${SITE.email}`}
              className="transition hover:text-foreground"
            >
              {SITE.email}
            </a>

            <StudioMark size={56} />
          </div>
        </div>
      </div>
    </footer>
  );
}
