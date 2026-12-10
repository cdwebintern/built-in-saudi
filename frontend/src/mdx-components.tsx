import type { MDXComponents } from "mdx/types";
import { Link } from "@/i18n/navigation";

// Blog bodies are styled by `.prose-article` in globals.css, so the mapping
// only has to fix behaviour: internal links go through the locale-aware Link,
// external ones open in a new tab.
export function useMDXComponents(): MDXComponents {
  return {
    a: ({ href = "", children, ...rest }) =>
      href.startsWith("/") ? (
        <Link href={href} {...rest}>
          {children}
        </Link>
      ) : (
        <a href={href} target="_blank" rel="noreferrer" {...rest}>
          {children}
        </a>
      ),
  };
}
