import { setRequestLocale } from "next-intl/server";
import CinemaColophon from "@/components/cinema/CinemaColophon";
import { use } from "react";

import Contact from "@/components/sections/Contact";

export default function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    // `data-cinema` matches the home page: the cinematic palette, no site bar,
    // and the fixed chrome rendered inside contact.
    <main data-cinema className="cinema relative min-h-svh">
      <Contact />
      <CinemaColophon />
    </main>
  );
}
