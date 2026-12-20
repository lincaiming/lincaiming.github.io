import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import tailwind from "@tailwindcss/vite";
import math from "remark-math";
import katex from "rehype-katex";
export default defineConfig({
  site: "https://lincaiming.github.io",
  trailingSlash: "always",
  integrations: [mdx()],
  vite: { plugins: [tailwind()] },
  markdown: {
    remarkPlugins: [math],
    rehypePlugins: [katex],
    shikiConfig: { theme: "github-dark" },
  },
});
