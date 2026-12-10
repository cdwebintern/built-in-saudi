// Absolute URLs (canonical links, the sitemap) need a base. Set
// NEXT_PUBLIC_SITE_URL in the deployment environment; the fallback keeps local
// builds and previews valid.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://builtinsaudi.com"
).replace(/\/$/, "");
