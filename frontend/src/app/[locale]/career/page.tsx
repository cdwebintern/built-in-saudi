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
    <main>
      <Career />
    </main>
  );
}
