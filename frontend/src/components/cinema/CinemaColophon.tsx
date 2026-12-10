import { SITE } from "@/lib/site";

// Prerendering forbids reading the clock, so cache the year instead of making
// the whole route dynamic for one line of chrome.
async function CurrentYear() {
  "use cache";
  return <>{new Date().getFullYear()}</>;
}

// Signs off the cinema pages in the page flow: the copyright and the review
// prompt scroll with the content instead of hanging in the fixed furniture.
export default async function CinemaColophon() {
  return (
    <div
      data-cinema-colophon
      className="relative z-10 flex flex-wrap items-center justify-between gap-4 px-4 pb-8 pt-6 sm:px-6"
    >
      <p className="u-caps text-[9px] text-foreground/45 sm:text-[10px]">
        © <CurrentYear /> {SITE.name}
      </p>

      <a
        href={SITE.googleReview}
        target="_blank"
        rel="noreferrer"
        className="bracket-btn px-4 py-2.5 text-[10px]"
      >
        Google review
      </a>
    </div>
  );
}
