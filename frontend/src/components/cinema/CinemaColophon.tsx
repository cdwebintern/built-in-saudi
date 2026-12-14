import { getTranslations } from "next-intl/server";
import { SITE } from "@/lib/site";
import SocialLinks from "@/components/ui/SocialLinks";
import StudioMark from "@/components/ui/StudioMark";

// Prerendering forbids reading the clock, so cache the year instead of making
// the whole route dynamic for one line of chrome.
async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

// Signs off the cinema pages in the page flow: the copyright and the review
// prompt scroll with the content instead of hanging in the fixed furniture.
export default async function CinemaColophon() {
  const t = await getTranslations("Footer");

  return (
    <div
      data-cinema-colophon
      className="relative z-10 mt-6 flex flex-wrap items-center justify-between gap-[var(--space-16)] px-[var(--container-px)] pt-[var(--section-space)] pb-2"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="u-caps text-[9px] text-foreground/45 sm:text-[10px]">
          © <CurrentYear /> {SITE.name}
        </p>

        <SocialLinks label={t("social")} className="gap-3" />
      </div>

      <div className="flex flex-wrap items-center gap-[var(--space-16)]">
        <StudioMark size={56} />

        <a
          href={SITE.googleReview}
          target="_blank"
          rel="noreferrer"
          className="bracket-btn px-4 py-2.5 text-[10px]"
        >
          Google review
        </a>
      </div>
    </div>
  );
}
