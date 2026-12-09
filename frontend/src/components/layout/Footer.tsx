import { useTranslations } from "next-intl";
import { SITE } from "@/lib/site";

async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/cdbusinessadvocacy/" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=100094035873209" },
  { label: "X", href: "https://twitter.com/advocacycd67671" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/cd-business-advocacy/" },
  { label: "TikTok", href: "https://www.tiktok.com/@cdbusinessadvocac" },
  { label: "Snapchat", href: "https://t.snapchat.com/qvhMzEeh" },
  { label: "YouTube", href: "https://www.youtube.com/channel/UCcizH1MGBqJtWxa9TBz3X8g" },
] as const;

export default function Footer() {
  const t = useTranslations("Footer");

  return (
    <footer data-site-footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-sm text-muted">
        <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
          <p>
            © <CurrentYear /> {SITE.name}. {t("rights")}
          </p>
          <a
            href={`mailto:${SITE.email}`}
            className="transition hover:text-foreground"
          >
            {SITE.email}
          </a>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start">
          {SOCIALS.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="transition hover:text-foreground"
            >
              {social.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}