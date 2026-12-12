import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatDate } from "@/lib/blog";
import type { Post } from "@/content/blog/registry";

// Articles leave the cinema chrome behind: no 3D stage, no snap log, just a
// single measured column on the site's paper so long copy can actually be read.
export default function Article({ post }: { post: Post }) {
  const t = useTranslations("Blog");
  const Body = post.Body;

  return (
    <article className="relative mx-auto w-full max-w-3xl px-[var(--container-px)] pt-[var(--section-space)] pb-[var(--section-space)]">
      <Link
        href="/blog"
        className="u-caps inline-flex items-center gap-3 text-[10px] text-muted transition-colors hover:text-foreground"
      >
        <span aria-hidden className="inline-block h-px w-6 bg-current" />
        {t("back")}
      </Link>

      <p className="u-caps mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-accent/90">
        <span>{post.tag}</span>
        <span aria-hidden className="text-border">
          /
        </span>
        <span className="text-muted">{formatDate(post.date)}</span>
        <span aria-hidden className="text-border">
          /
        </span>
        <span className="text-muted">
          {t("minutes", { minutes: post.minutes })}
        </span>
      </p>

      <h1 className="mt-5 font-display text-[clamp(27px,4.2vw,44px)] leading-[1.12] tracking-[0.01em] text-foreground">
        {post.title}
      </h1>

      <p className="section-desc mt-5 max-w-[58ch]">{post.excerpt}</p>

      <div
        aria-hidden
        className="mt-10 h-px w-full bg-linear-to-r from-border via-border/40 to-transparent"
      />

      <div className="prose-article mt-10">
        <Body />
      </div>

      <div className="mt-16 border-t border-border/60 pt-8">
        <Link href="/blog" className="bracket-btn px-5 py-3 text-[10px]">
          {t("back")}
        </Link>
      </div>
    </article>
  );
}
