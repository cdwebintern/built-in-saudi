// import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import Services from "@/components/sections/Services";
import Hero from "@/components/sections/Hero"

export default function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  // const t = useTranslations("Home");

  return (
    <main >
      
      <Hero />
<Services />
      <ThemeToggle />
    </main>
  );
}