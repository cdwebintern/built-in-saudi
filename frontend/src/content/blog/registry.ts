import type { ComponentType } from "react";
import SaudiGateway from "./en/saudi-gateway-to-the-gulf.mdx";
import CompanySetup from "./en/company-setup-sequence.mdx";

// One entry per article. The body lives in MDX, the metadata lives here so the
// index, the article route and generateStaticParams all read a single source
// that TypeScript can check. Adding a post is a file plus a row.
export type Post = {
  slug: string;
  locale: string;
  title: string;
  excerpt: string;
  /** ISO date, printed as-is after formatting in the page. */
  date: string;
  tag: string;
  /** Author's estimate; printed beside the date. */
  minutes: number;
  Body: ComponentType;
};

export const POSTS: Post[] = [
  {
    slug: "saudi-gateway-to-the-gulf",
    locale: "en",
    title: "Why Saudi is the gateway, not just a market",
    excerpt:
      "The Kingdom now rewards companies that build a base rather than a sales office. What changed, and why the Gulf reads a Riyadh entity differently.",
    date: "2026-11-18",
    tag: "Markets",
    minutes: 6,
    Body: SaudiGateway,
  },
  {
    slug: "company-setup-sequence",
    locale: "en",
    title: "Setting up in Saudi Arabia: the sequence that holds",
    excerpt:
      "Licence, registration, municipality, tax, labour, bank. The order matters more than the paperwork, and the gaps between steps are where timelines die.",
    date: "2026-12-02",
    tag: "Business setup",
    minutes: 7,
    Body: CompanySetup,
  },
];
