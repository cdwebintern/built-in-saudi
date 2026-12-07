import { setRequestLocale } from "next-intl/server";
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
    <main>
      <About />
    </main>
  );
}
