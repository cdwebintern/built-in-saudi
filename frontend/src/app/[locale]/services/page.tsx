import { setRequestLocale } from "next-intl/server";
import CinemaColophon from "@/components/cinema/CinemaColophon";
import { use } from "react";

import ServicesPage from "@/components/sections/ServicesPage";

export default function ServicesRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    // `data-cinema` matches the home page: the cinematic palette, no site bar,
    // and the fixed chrome rendered inside services.
    <main data-cinema className="cinema relative min-h-svh">
      <ServicesPage />
      <CinemaColophon />
    </main>
  );
}
