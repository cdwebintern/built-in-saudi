import { setRequestLocale } from "next-intl/server";
import { use } from "react";

import Career from "@/components/sections/Career";

export default function CareerPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    // `data-cinema` matches the home page: night palette, no site bar, and the
    // fixed chrome rendered inside career.
    <main data-cinema className="cinema relative min-h-svh">
      <Career />
    </main>
  );
}
