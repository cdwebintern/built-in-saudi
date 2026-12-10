// import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import CinemaColophon from "@/components/cinema/CinemaColophon";
import { use } from "react";

import Mission from "@/components/sections/Mission";
import Experience from "@/components/sections/Experience";
import Services from "@/components/sections/Services";
import Approach from "@/components/sections/Approach";
import Closing from "@/components/sections/Closing";
import Hero from "@/components/sections/Hero";
import EarthStage from "@/components/three/EarthStage";
import CinemaChrome from "@/components/cinema/CinemaChrome";

export default function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);
  // const t = useTranslations("Home");

  return (
    // `data-cinema` carries the cinematic palette (light by default, night
    // under `.dark`) and swaps the site bar for the fixed chrome below.
    <main data-cinema className="cinema relative min-h-svh">
      {/* Page-wide 3D background; the opening only provides the scroll range */}
      <EarthStage />
      <CinemaChrome />

      <Hero />
      <Mission />
      <Experience />
      <Services />
      <Approach />
      <Closing />
      <CinemaColophon />
    </main>
  );
}
