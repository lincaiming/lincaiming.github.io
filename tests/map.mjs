import { globSync, writeFileSync } from "node:fs";
const paths = globSync("**/index.html", { cwd: "dist" }).sort();
writeFileSync(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths
      .map(
        (p) =>
          "<url><loc>https://lincaiming.github.io/" +
          p.replace("index.html", "") +
          "</loc></url>",
      )
      .join("") +
    "</urlset>",
);
