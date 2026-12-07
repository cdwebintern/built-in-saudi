import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { ThemeProvider } from "@/components/theme-provider";
import "../globals.css";
import { Inter, IBM_Plex_Sans_Arabic } from "next/font/google";
import SmoothScroll from "@/components/effects/SmoothScroll";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const inter = Inter({ subsets: ["latin"], variable: "--font-latin" });
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});
export const metadata: Metadata = {
  title: "Built in Saudi",
  description: "Built in Saudi",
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
  className={`${inter.variable} ${plexArabic.variable}`}
  suppressHydrationWarning
>
      <body>
         <SmoothScroll />
        <NextIntlClientProvider>
          <ThemeProvider>
               <Header />
    {children}
    <Footer />
          </ThemeProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}