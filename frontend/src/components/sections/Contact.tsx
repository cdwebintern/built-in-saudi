import { useTranslations } from "next-intl";
import { Clock, Mail, MapPin } from "lucide-react";
import Reveal from "@/components/effects/Reveal";
import TiltCard from "@/components/ui/TiltCard";
import ContactForm from "@/components/sections/ContactForm";

// Change this to the address that should receive enquiries
const CONTACT_EMAIL = "hello@builtinsaudi.com";

const STEPS = ["reply", "call", "plan"] as const;

export default function Contact() {
  const t = useTranslations("Contact");

  const details = [
    { key: "email", Icon: Mail, href: `mailto:${CONTACT_EMAIL}` },
    { key: "office", Icon: MapPin, href: null },
    { key: "response", Icon: Clock, href: null },
  ] as const;

  return (
    <>
      {/* Intro + ways to reach us */}
      <section className="relative w-full overflow-hidden bg-background pb-20 pt-28">
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 end-0 size-[28rem] rounded-full bg-primary/10 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-6xl px-6">
          <Reveal>
            <div className="max-w-3xl text-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface/80 px-4 py-1.5 text-sm text-muted">
                <span className="size-2 rounded-full bg-glow" />
                {t("badge")}
              </span>
              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
                <span className="block">{t("titleLine1")}</span>
                <span className="block text-primary">{t("titleLine2")}</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
                {t("description")}
              </p>
            </div>
          </Reveal>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {details.map(({ key, Icon, href }, i) => (
              <Reveal key={key} delay={i * 0.1} className="h-full">
                <TiltCard>
                  <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary [transform:translateZ(50px)] dark:text-glow">
                    <Icon className="size-6" aria-hidden />
                  </div>
                  <p className="mt-5 text-sm uppercase tracking-widest text-muted [transform:translateZ(20px)]">
                    {t(`details.${key}.label`)}
                  </p>
                  {href ? (
                    <a
                      href={href}
                      className="mt-2 inline-block font-semibold text-foreground underline-offset-4 transition hover:text-primary hover:underline [transform:translateZ(35px)]"
                    >
                      {t(`details.${key}.value`)}
                    </a>
                  ) : (
                    <p className="mt-2 font-semibold text-foreground [transform:translateZ(35px)]">
                      {t(`details.${key}.value`)}
                    </p>
                  )}
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Form + what happens next */}
      <section className="relative w-full bg-background pb-24">
        <div className="mx-auto grid w-full max-w-6xl gap-12 px-6 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <Reveal>
            <div className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
              <p className="text-sm font-medium uppercase tracking-widest text-accent">
                {t("form.eyebrow")}
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {t("form.title")}
              </h2>
              <div className="mt-8">
                <ContactForm email={CONTACT_EMAIL} />
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.12}>
            <div className="lg:sticky lg:top-24">
              <p className="text-sm font-medium uppercase tracking-widest text-accent">
                {t("next.eyebrow")}
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {t("next.title")}
              </h2>

              <ol className="mt-8 space-y-6">
                {STEPS.map((key, i) => (
                  <li key={key} className="flex gap-4">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-sm font-semibold text-primary">
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {t(`next.steps.${key}.title`)}
                      </h3>
                      <p className="mt-1 leading-relaxed text-muted">
                        {t(`next.steps.${key}.text`)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
