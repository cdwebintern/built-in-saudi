import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import HomeLink from "@/components/layout/HomeLink";
import ThemeToggle from "@/components/ui/ThemeToggle";
import MobileMenu from "@/components/layout/MobileMenu";
import { SITE } from "@/lib/site";
// import LanguageSwitcher from "@/components/ui/LanguageSwitcher";

export default function Header() {
  const t = useTranslations("Header");

  const links = [
    { href: "/", label: t("home") },
    { href: "/services", label: t("services") },
    { href: "/about", label: t("about") },
    { href: "/country-desk", label: t("countryDesk") },
    { href: "/blog", label: t("blog") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    <header
      data-site-header
      className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md"
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <HomeLink className="flex items-center gap-2 text-lg font-semibold">
          <span className="h-2.5 w-2.5 rounded-full bg-accent" />
          {SITE.name}
        </HomeLink>

        <nav className="hidden items-center gap-5 md:flex lg:gap-8">
          {links.map((l) =>
            l.href === "/" ? (
              <HomeLink
                key={l.href}
                className="whitespace-nowrap text-sm text-muted transition hover:text-foreground"
              >
                {l.label}
              </HomeLink>
            ) : (
              <Link
                key={l.href}
                href={l.href}
                className="whitespace-nowrap text-sm text-muted transition hover:text-foreground"
              >
                {l.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {/* <LanguageSwitcher /> */}
          <ThemeToggle />
          <MobileMenu
            links={links}
            labels={{
              open: t("openMenu"),
              close: t("closeMenu"),
              menu: t("menu"),
            }}
          />
        </div>
      </div>
    </header>
  );
}