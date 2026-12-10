import type { Metadata } from "next";
import { use } from "react";
import { setRequestLocale } from "next-intl/server";
import CinemaColophon from "@/components/cinema/CinemaColophon";
import BlogIndex from "@/components/blog/BlogIndex";

export const metadata: Metadata = {
  title: "Journal — Built in Saudi",
  description:
    "Field notes on entering Saudi Arabia and the wider Gulf: setup sequences, market behaviour and the decisions behind a successful base.",
};

export default function BlogRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = use(params);
  setRequestLocale(locale);

  return (
    // Same shell as the services route: the cinematic palette, no site bar, and
    // the chrome rendered inside so the arc and nav scroll correctly.
    <main data-cinema className="cinema relative min-h-svh">
      <BlogIndex locale={locale} />
      <CinemaColophon />
    </main>
  );
}
