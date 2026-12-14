import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Log from "@/components/cinema/Log";
import { SITE } from "@/lib/site";

// Log 06. The handover: one conversation, one inbox, no form funnel between
// the visitor and a person.
export default function Closing() {
  const c = useTranslations("Story.contact");
  const contactParagraphs = c.raw("text") as string[];

  return (
    <>
      <Log id="contact" title={c("title")} align="center">
        <div className="log-copy log-copy--caret mx-auto max-w-[32em]">
          {contactParagraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-[var(--space-32)] flex flex-col items-center gap-[var(--space-16)]">
          <a
            href={`mailto:${SITE.email}`}
            className="bracket-btn px-6 py-3.5 text-[10px]"
          >
            {c("email")}
          </a>
          <Link
            href="/contact"
            className="cine-underline u-caps text-[10px] text-muted hover:text-foreground"
          >
            {c("form")}
          </Link>
          <p className="u-caps text-[9px] text-foreground/45">{c("response")}</p>
        </div>
      </Log>
    </>
  );
}
