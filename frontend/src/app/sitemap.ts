import type { MetadataRoute } from "next";
import { POSTS } from "@/content/blog/registry";
import { SITE_URL } from "@/lib/site-url";
import { routing } from "@/i18n/routing";

// Every page is prerendered, so the sitemap is built once at compile time.
const ROUTES: { path: string; priority: number }[] = [
  { path: "", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/about", priority: 0.8 },
  { path: "/country-desk", priority: 0.8 },
  { path: "/blog", priority: 0.8 },
  { path: "/contact", priority: 0.7 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const prefix = (locale: string) =>
    locale === routing.defaultLocale ? "" : `/${locale}`;

  const pages = routing.locales.flatMap((locale) =>
    ROUTES.map((route) => ({
      url: `${SITE_URL}${prefix(locale)}${route.path || "/"}`,
      priority: route.priority,
    })),
  );

  const posts = POSTS.map((post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: new Date(`${post.date}T00:00:00Z`),
    priority: 0.6,
  }));

  return [...pages, ...posts];
}
