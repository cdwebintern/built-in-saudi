import { setRequestLocale } from "next-intl/server";
import CinemaColophon from "@/components/cinema/CinemaColophon";
import { use } from "react";

import CountryDesk from "@/components/sections/CountryDesk";

export default function CountryDeskPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    // `data-cinema` matches the home page: the cinematic palette, no site bar,
    // and the fixed chrome rendered inside country desk.
    <main data-cinema className="cinema relative min-h-dvh">
      <CountryDesk />
      <CinemaColophon />
    </main>
  );
}
