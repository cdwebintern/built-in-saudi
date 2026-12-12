import { setRequestLocale } from "next-intl/server";
import CinemaColophon from "@/components/cinema/CinemaColophon";
import { use } from "react";

import About from "@/components/sections/About";

export default function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    // `data-cinema` matches the home page: the cinematic palette, no site bar,
    // and the fixed chrome rendered inside about.
    <main data-cinema className="cinema relative min-h-dvh">
      <About />
      <CinemaColophon />
    </main>
  );
}
