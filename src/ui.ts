const button = (id: string) => document.getElementById(id)!;
button("mode").onclick = () => {
  const dark = document.documentElement.classList.toggle("dark");
  try {
    localStorage.theme = dark ? "dark" : "light";
  } catch {}
};
button("menu").onclick = () => {
  button("menu").ariaExpanded = String(
    document.querySelector("nav")!.classList.toggle("open"),
  );
};
const dialog = document.querySelector("dialog")!;
const input = dialog.querySelector("input")!;
button("search").onclick = () => {
  dialog.showModal();
  input.focus();
};
dialog.querySelector("button")!.onclick = () => dialog.close();
let tick = 0;
input.oninput = async () => {
  const token = ++tick,
    q = input.value.trim(),
    target = button("matches");
  const english = document.documentElement.lang === "en";
  target.replaceChildren();
  if (!q) return;
  try {
    const path = "/pagefind/pagefind.js";
    const pf = await import(/* @vite-ignore */ path);
    const result = await pf.search(q);
    const pages = await Promise.all(
      result.results.slice(0, 10).map((r: any) => r.data()),
    );
    if (token !== tick) return;
    if (!pages.length) target.innerText = english ? "No matches" : "未找到结果";
    for (const page of pages) {
      const link = document.createElement("a");
      link.href = page.url;
      link.innerText = page.meta.title;
      target.append(link);
    }
  } catch {
    if (token === tick)
      target.innerText = english
        ? "Search index unavailable"
        : "搜索索引不可用";
  }
};
document.querySelectorAll<HTMLButtonElement>("[data-filter]").forEach(
  (b) =>
    (b.onclick = () => {
      document
        .querySelectorAll("[data-filter]")
        .forEach((el) => (el.ariaPressed = String(el === b)));
      document
        .querySelectorAll<HTMLElement>("[data-category]")
        .forEach(
          (el) =>
            (el.hidden =
              !!b.dataset.filter && el.dataset.category !== b.dataset.filter),
        );
    }),
);
async function renderDiagrams() {
  const diagrams = document.querySelectorAll<HTMLElement>(".mermaid");
  if (diagrams.length) {
    const { default: mermaid } = await import("mermaid");
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "neutral",
    });
    await mermaid.run({ nodes: diagrams });
  }
}
void renderDiagrams();
