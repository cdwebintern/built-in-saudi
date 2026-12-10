import type { ComponentType } from "react";

declare module "*.mdx" {
  const MDXComponent: ComponentType<{
    components?: import("mdx/types").MDXComponents;
  }>;
  export default MDXComponent;
}
