import { useTranslations } from "next-intl";
import Backdrop from "@/components/cinema/Backdrop";
import CinemaChrome from "@/components/cinema/CinemaChrome";
import Log from "@/components/cinema/Log";
import ContactForm from "@/components/sections/ContactForm";
import { SITE } from "@/lib/site";
import { reveal } from "@/lib/reveal";

const CONTACT_EMAIL = SITE.email;

const DETAILS = ["email", "office", "response"] as const;
const STEPS = ["reply", "call", "plan"] as const;

// The contact route stays inside the home page's night shoot: an opening title
// card, a contact readout, then the enquiry and what-happens-next logs.
export default function Contact() {
  const t = useTranslations("Contact");
  const story = useTranslations("Story");

  const chapters = [
    { id: "beginning", label: t("chapters.opening") },
    { id: "form", label: t("chapters.form") },
    { id: "next", label: t("chapters.next") },
  ];
  const offices = t.raw("offices.items") as string[];

  return (
    <>
      {/* Fixed dusk landscape, same backdrop as the home stage */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-background"
      >
        <Backdrop />
        <div className="absolute inset-0 bg-background/25 lg:bg-transparent lg:bg-linear-to-r lg:from-background/60 lg:via-background/15 lg:to-transparent" />
      </div>

      <CinemaChrome
        chapters={chapters}
        hint={story("hint")}
        current="contact"
      />

      {/* Opening credits */}
      <section
        id="beginning"
        data-chapter="beginning"
        className="section flex flex-col items-center justify-center text-center"
      >
        <p {...reveal(0, "hero")} className="u-caps text-accent/90">
          {t("badge")}
        </p>

        <h1
          {...reveal(90, "hero")}
          className="cinema-title mt-[var(--space-24)] max-w-5xl text-[clamp(20px,calc((100vw-32px)/24),44px)] text-foreground"
        >
          <span className="block">{t("titleLine1")}</span>
          <span className="block">{t("titleLine2")}</span>
        </h1>

        <p
          {...reveal(190, "hero")}
          className="section-desc mt-[var(--space-24)] max-w-[34em]"
        >
          {t("description")}
        </p>
      </section>

      {/* Ways to reach us, read as a data strip */}
      <section className="relative z-10 w-full bg-background/40 backdrop-blur-sm">
        <dl className="mx-auto grid w-full max-w-[var(--container-max)] sm:grid-cols-3">
          {DETAILS.map((key, i) => (
            <div
              key={key}
              {...reveal(i * 70)}
              className="bg-background/40 px-6 py-6"
            >
              <dt className="u-caps text-accent/90">
                {t(`details.${key}.label`)}
              </dt>
              <dd className="mt-2 font-body text-sm text-foreground">
                {key === "email" ? (
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="cine-underline"
                  >
                    {t(`details.${key}.value`)}
                  </a>
                ) : (
                  t(`details.${key}.value`)
                )}
              </dd>
            </div>
          ))}
        </dl>

        {/* Global fulfilment centres plus the direct lines */}
        <div
          {...reveal()}
          className="mx-auto grid w-full max-w-[var(--container-max)] gap-[var(--space-24)] px-[var(--container-px)] py-[var(--space-24)] sm:grid-cols-[1fr_auto] sm:items-end"
        >
          <div>
            <p className="u-caps text-accent/90">{t("offices.title")}</p>
            <ul className="mt-3 grid gap-x-8 gap-y-1.5 sm:grid-cols-2">
              {offices.map((office) => (
                <li key={office} className="font-body text-sm text-foreground">
                  {office}
                </li>
              ))}
            </ul>
          </div>

          <div className="u-caps flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px]">
            <a
              href={SITE.phoneHref}
              className="cine-underline text-muted hover:text-foreground"
            >
              {t("links.phone")}
            </a>
            <a
              href={SITE.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="cine-underline text-muted hover:text-foreground"
            >
              {t("links.whatsapp")}
            </a>
            <a
              href={SITE.zoom}
              target="_blank"
              rel="noreferrer"
              className="cine-underline text-muted hover:text-foreground"
            >
              {t("links.zoom")}
            </a>
          </div>
        </div>
      </section>

      {/* Log 01 — the enquiry */}
      <Log id="form" title={t("form.title")} align="center" wide>
        <div
          {...reveal()}
          className="mx-auto max-w-[64em] rounded-2xl border border-border bg-background/80 p-[var(--space-32)] backdrop-blur-md sm:p-[var(--space-40)] lg:p-[var(--space-48)]"
        >
          <p className="u-caps mb-6 text-accent/90">{t("form.eyebrow")}</p>
          <ContactForm email={CONTACT_EMAIL} />
        </div>
      </Log>

      {/* Log 02 — what happens next */}
      <Log id="next" title={t("next.title")} align="center" wide>
        <ol className="mx-auto mt-[var(--space-24)] max-w-[42em]">
          {STEPS.map((key, i) => (
            <li
              key={key}
              {...reveal(i * 70)}
              className="py-4 text-center"
            >
              <p className="flex items-center justify-center gap-3">
                <span className="u-caps text-glow/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="font-body text-[15px] font-medium tracking-wide text-foreground">
                  {t(`next.steps.${key}.title`)}
                </span>
              </p>
              <p className="mt-1 text-[13px] leading-relaxed text-muted">
                {t(`next.steps.${key}.text`)}
              </p>
            </li>
          ))}
        </ol>

        <p
          {...reveal(120)}
          className="u-caps mt-[var(--space-24)] text-[9px] text-foreground/45"
        >
          {t("details.response.value")}
        </p>
      </Log>
    </>
  );
}
