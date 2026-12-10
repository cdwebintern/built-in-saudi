import { POSTS, type Post } from "@/content/blog/registry";

// The registry is static data, so no cache directive is needed: everything here
// is resolved at build time and the routes stay prerendered.
const newestFirst = (a: Post, b: Post) => b.date.localeCompare(a.date);

/** Posts for a locale, newest first. Falls back to English before translation. */
export function listPosts(locale: string): Post[] {
  const localised = POSTS.filter((post) => post.locale === locale);
  const source = localised.length > 0 ? localised : POSTS.filter((p) => p.locale === "en");
  return [...source].sort(newestFirst);
}

export function getPost(locale: string, slug: string): Post | undefined {
  return listPosts(locale).find((post) => post.slug === slug);
}

/** Every slug on the site, for generateStaticParams and the sitemap. */
export function allSlugs(): string[] {
  return [...new Set(POSTS.map((post) => post.slug))];
}

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

export function formatDate(iso: string): string {
  return dateFormat.format(new Date(`${iso}T00:00:00Z`));
}
