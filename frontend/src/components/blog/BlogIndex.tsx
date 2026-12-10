import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import Backdrop from "@/components/cinema/Backdrop";
import CinemaChrome from "@/components/cinema/CinemaChrome";
import { formatDate, listPosts } from "@/lib/blog";

// The index keeps the night shoot: title card, then the entries as a quiet
// manifest. Cards are plain borders rather than holo panels, because the scene
// behind them is already moving and prose needs a still ground.
export default function BlogIndex({ locale }: { locale: string }) {
  const t = useTranslations("Blog");
  const story = useTranslations("Story");
  const posts = listPosts(locale);

  const chapters = [
    { id: "beginning", label: t("chapters.opening") },
    { id: "posts", label: t("chapters.posts") },
  ];

  return (
    <>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-background"
      >
        <Backdrop />
        <div className="absolute inset-0 bg-background/25 lg:bg-transparent lg:bg-linear-to-r lg:from-background/60 lg:via-background/15 lg:to-transparent" />
      </div>

      <CinemaChrome chapters={chapters} hint={story("hint")} current="blog" />

      <section
        id="beginning"
        data-chapter="beginning"
        className="relative z-10 flex min-h-svh w-full flex-col items-center justify-center px-5 pt-24 pb-24 text-center"
      >
        <p className="u-caps text-accent/90">{t("badge")}</p>

        <h1 className="cinema-title mt-7 max-w-5xl text-[clamp(20px,calc((100vw-32px)/24),44px)] text-foreground">
          <span className="block">{t("titleLine1")}</span>
          <span className="block">{t("titleLine2")}</span>
        </h1>

        <p className="section-desc mt-7 max-w-[34em]">{t("description")}</p>

        <a href="#posts" className="bracket-btn mt-10">
          {t("index.title")}
        </a>
      </section>

      <section
        id="posts"
        data-chapter="posts"
        className="relative z-10 w-full px-5 pt-10 pb-28 sm:px-6"
      >
        <div className="mx-auto w-full max-w-5xl">
          <div className="holo max-w-[40em] px-6 py-7 sm:px-8">
            <p className="log-header">Log 01 / 01</p>
            <h2 className="log-title mt-3">{t("index.title")}</h2>
            <p className="log-copy mt-4">{t("index.intro")}</p>
          </div>

          <ul className="mt-10 grid gap-x-10 gap-y-2">
            {posts.map((post, i) => (
              <li key={post.slug}>
                <Link
                  href={`/blog/${post.slug}`}
                  className="group grid gap-3 border-t border-border/50 py-7 sm:grid-cols-[7rem_1fr] sm:gap-8"
                >
                  <div className="flex items-baseline gap-3 sm:block">
                    <span className="u-caps text-[10px] text-glow/70">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="u-caps mt-0 text-[10px] text-muted sm:mt-2">
                      {formatDate(post.date)}
                    </p>
                  </div>

                  <div>
                    <p className="u-caps text-[10px] text-accent/90">{post.tag}</p>
                    <h3 className="mt-2 font-display text-[clamp(20px,2.2vw,28px)] leading-tight text-foreground transition-colors group-hover:text-accent">
                      {post.title}
                    </h3>
                    <p className="mt-3 max-w-[46em] text-sm leading-relaxed text-muted">
                      {post.excerpt}
                    </p>
                    <p className="u-caps mt-4 flex items-center gap-3 text-[10px] text-muted transition-colors group-hover:text-foreground">
                      {t("read")}
                      <span
                        aria-hidden
                        className="inline-block h-px w-6 bg-current transition-all group-hover:w-10"
                      />
                      <span className="text-glow/70">
                        {t("minutes", { minutes: post.minutes })}
                      </span>
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
