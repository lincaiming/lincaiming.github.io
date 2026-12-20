import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { globSync, existsSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { setTimeout as wait } from "node:timers/promises";
const server = spawn(
  "python3",
  ["-m", "http.server", "8754", "--bind", "127.0.0.1", "-d", "dist"],
  { stdio: "ignore" },
);
let browser;
try {
  browser = await chromium.launch({
    executablePath: process.env.CHROME || "/usr/bin/chromium",
  });
  const p = await browser.newPage({ baseURL: "http://127.0.0.1:8754" });
  p.setDefaultTimeout(6000);
  const errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await wait(200);
  for (const width of [1440, 375]) {
    await p.setViewportSize({ width, height: 960 });
    for (const file of globSync("**/index.html", { cwd: "dist" })) {
      const path = "/" + file.replace("index.html", "");
      await p.goto(path);
      if (path === "/" && process.env.COVER && width === 1440)
        await p.screenshot({
          path: "public/cover.png",
          clip: { x: 0, y: 0, width: 1440, height: 756 },
        });
      if (path === "/" && process.env.SNAP)
        await p.screenshot({ path: "../screen" + width + ".png" });
      const canonical = "https://lincaiming.github.io" + path;
      assert.equal(
        await p.locator("link[rel=canonical]").getAttribute("href"),
        canonical,
      );
      assert.equal(await p.locator("link[hreflang]").count(), 3);
      assert.ok(
        readFileSync("dist/sitemap.xml", "utf8").includes(
          "<loc>" + canonical + "</loc>",
        ),
      );
      assert.equal(
        JSON.parse(await p.locator('[type="application/ld+json"]').innerText())
          .url,
        canonical,
      );
      for (const link of await p
        .locator('a[href^="/"],link[hreflang]')
        .evaluateAll((nodes) => nodes.map((n) => new URL(n.href).pathname)))
        assert.ok(existsSync("dist" + link + "index.html"), link);
      assert.equal(await p.locator("h1").count(), 1);
      if (path.includes("/tools/") && path.split("/").at(-2) !== "tools") {
        const out = p.locator("output").first();
        const old = await out.textContent();
        assert.ok(await out.isVisible());
        assert.ok(Number(old) > 0, path);
        await p.locator("form input").first().fill("0");
        assert.equal(await out.textContent(), "—");
        await p.locator("form button").click();
        await p.waitForFunction(
          () => document.querySelector("output").value !== "—",
        );
        assert.equal(await out.textContent(), old);
      }
      if (path.includes("fisheye"))
        assert.equal((await p.locator("polyline").count()) >= 4, true);
      if (path.includes("focal-length"))
        await p.locator(".mermaid svg").waitFor();
      if (path.includes("/blog/") && !path.endsWith("blog/"))
        assert.ok(await p.locator(".katex").count());
      assert.ok(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflow " + width,
      );
    }
    console.log("Routes verified", width);
  }
  await p.goto("/blog/");
  await p.locator("[data-filter]").last().click();
  assert.equal(await p.locator(".row:visible").count(), 1);
  await p.click("#mode");
  await p.reload();
  assert.ok(await p.locator("html.dark").count());
  await p.click("#menu");
  await p.locator("nav").waitFor();
  for (const [path, q] of [
    ["/", "鱼眼"],
    ["/en/", "fisheye"],
  ]) {
    await p.goto(path);
    await p.click("#search");
    await p.fill("input[type=search]", q);
    await p.locator('#matches a[href*="fisheye"]').first().waitFor();
  }
  assert.deepEqual(errors, []);
  console.log("Search, filters, mobile menu and theme passed");
} finally {
  await browser?.close();
  server.kill();
}
