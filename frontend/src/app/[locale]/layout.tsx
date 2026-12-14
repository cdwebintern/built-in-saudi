import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ThemeProvider } from "@/components/theme-provider";
import "../globals.css";
import { Inter, IBM_Plex_Sans_Arabic, Cabin, Exo_2 } from "next/font/google";
import SmoothScroll from "@/components/effects/SmoothScroll";
import Reveal from "@/components/effects/Reveal";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SiteLoader from "@/components/layout/SiteLoader";
import WhatsAppButton from "@/components/cinema/WhatsAppButton";

const inter = Inter({ subsets: ["latin"], variable: "--font-latin" });
// Cinema typography: Cabin for wide-tracked titles, Exo 2 for the log copy.
const cabin = Cabin({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-cabin",
  display: "swap",
});
const exo = Exo_2({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-exo",
  display: "swap",
});
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});
export const metadata: Metadata = {
  title: "Built in Saudi",
  description:
    "Business advocacy that catalyses business to go global. Business setup, export advisory and country desks in 19 markets.",
};

// Pin the layout viewport so phones never zoom out to a desktop canvas, and
// keep `viewport-fit=cover` so the safe-area insets the CSS reads are real.
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html
  lang={locale}
  dir={locale.startsWith("ar") ? "rtl" : "ltr"}
  className={`${inter.variable} ${plexArabic.variable} ${cabin.variable} ${exo.variable}`}
  suppressHydrationWarning
>
      <body>
        <noscript>
          <style>{`[data-site-loader]{display:none!important}html,body{overflow:auto!important;scrollbar-gutter:auto!important}`}</style>
        </noscript>
        <SiteLoader />
        <SmoothScroll />
        <Reveal />
        <NextIntlClientProvider>
          <ThemeProvider>
               <Header />
    {children}
    <Footer />
            {/* A direct child of <body>: no page wrapper, transform or
                overflow clip can move or hide the floating action. */}
            <WhatsAppButton />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}