import { useTranslations } from "next-intl";
import {
  Building2,
  Landmark,
  ShieldCheck,
  Users,
  Calculator,
  Handshake,
} from "lucide-react";
import Reveal from "@/components/effects/Reveal";
import TiltCard from "@/components/ui/TiltCard";

const SERVICES = [
  { key: "formation", Icon: Building2 },
  { key: "headquarters", Icon: Landmark },
  { key: "government", Icon: ShieldCheck },
  { key: "workforce", Icon: Users },
  { key: "tax", Icon: Calculator },
  { key: "marketEntry", Icon: Handshake },
] as const;

export default function Services() {
  const t = useTranslations("Services");

  return (
    <section
      id="services"
      className="relative z-10 w-full scroll-mt-20 bg-background/90 py-24 lg:bg-background/75"
    >
      {/* Soft fade above the section: the scene melts into the page instead of
          being cut by a hard edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-full h-40 bg-linear-to-b from-transparent to-background/90 lg:to-background/75"
      />

      <div className="mx-auto w-full max-w-6xl px-6">
        <Reveal>
          <div className="max-w-2xl text-start">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {t("title")}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              {t("subtitle")}
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map(({ key, Icon }, i) => (
            <Reveal key={key} delay={(i % 3) * 0.12} className="h-full">
              <TiltCard>
                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/15 text-primary transform-[translateZ(50px)] dark:text-glow">
                  <Icon className="size-6" aria-hidden />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-foreground transform-[translateZ(35px)]">
                  {t(`items.${key}.title`)}
                </h3>
                <p className="mt-2 leading-relaxed text-muted transform-[translateZ(20px)]">
                  {t(`items.${key}.description`)}
                </p>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}