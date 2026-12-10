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
      className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-border/40 px-4 pb-8 pt-6 sm:px-6"
    >
      <p className="u-caps text-[9px] text-foreground/45 sm:text-[10px]">
        © <CurrentYear /> {SITE.name}
      </p>

      <a
        href={SITE.googleReview}
        target="_blank"
        rel="noreferrer"
        className="bracket-btn flex items-center gap-2 px-4 py-2.5 text-[10px]"
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-3.5 fill-accent">
          <path d="M12 2.25l2.955 6.42 7.045.86-5.2 4.79 1.42 6.93L12 17.7l-6.22 3.55 1.42-6.93-5.2-4.79 7.045-.86L12 2.25z" />
        </svg>
        Google review
      </a>
    </div>
  );
}
