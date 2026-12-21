import type { MDXComponents } from "mdx/types";

/** Maps MDX elements to semantic HTML so Tailwind's `.prose-blog` styles apply. */
export function useMDXComponents(components: MDXComponents): MDXComponents {
  return { ...components };
}
