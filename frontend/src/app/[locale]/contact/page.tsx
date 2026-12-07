import { setRequestLocale } from "next-intl/server";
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
    <main>
      <Contact />
    </main>
  );
}
