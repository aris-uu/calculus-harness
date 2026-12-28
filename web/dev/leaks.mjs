// Finds styles that leak between screens. The style sheets of all visited screens stay loaded, so an unscoped class in one can spoil another.
// Every screen is opened twice, on its own and after all the others, and each element's computed style is compared.
// node dev/leaks.mjs [address of the dev server] [width] [only screens with this in their name]
import { chromium } from "playwright-core";
import { open, prepare, screens } from "./screens.mjs";
const [url = "http://localhost:5178", width = "390", only = ""] = process.argv.slice(2), w = +width;
const ALL = ["home", "papers", "progress", "basics", "chart", "warm", "settings", "admin", "editor", "classes", "sheet", "results", "graph", "topics", "skill", "probe", "player", "playerui", "plot", "worksheet", "mathinput", "kinds/index"];
const browser = await chromium.launch({ channel: "chrome" });
const measure = () => {
  document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.cancel(); } });
  return [...document.querySelectorAll("#app *, .mi-board, .mi-board *")].filter((e) => !e.closest(".katex, svg, math-field, md-circular-progress")).map((e) => {
    const all = (pseudo) => { const s = getComputedStyle(e, pseudo), o = {}; for (const k of s) if (!/^(animation|transition|perspective-origin|transform-origin|--)/.test(k)) o[k] = s.getPropertyValue(k); return o; };
    return { n: `${e.localName}.${[...e.classList].join(".")}`, s: all(null), b: all("::before"), a: all("::after") };
  });
};
async function visit(id, screen, loaded) {
  const p = await open(browser, url, id, screen, w);
  try {
    if (loaded) { await p.evaluate((l) => Promise.all(l.map((m) => import(`/src/${m}.ts`))), ALL); await p.waitForTimeout(400); }
    return await p.evaluate(measure);
  } finally { await p.context().close(); }
}
let bad = 0;
{
  const id = await prepare(browser, url);
  const todo = screens(id).filter(([n]) => !only || n.includes(only));
  await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { for (let s; (s = todo.shift());) {
    try {
      const [x, y] = [await visit(id, s, false), await visit(id, s, true)], seen = new Set();
      if (x.length !== y.length) console.log(`${s[0]}: ${x.length} and ${y.length} elements, compared loosely`);
      x.forEach((e, i) => { const f = y[i]; if (!f || f.n !== e.n) return; for (const k of ["s", "b", "a"]) {
        const d = Object.keys(e[k]).filter((q) => e[k][q] !== f[k][q] && !/^(width|height|inline-size|block-size|inset|top|left|right|bottom)/.test(q));
        if (d.length) seen.add(`   ${e.n}${{ s: "", b: "::before", a: "::after" }[k]}: ${d.slice(0, 5).map((q) => `${q} ${e[k][q]} > ${f[k][q]}`).join("; ").slice(0, 230)}`);
      } });
      bad += seen.size; console.log(`${seen.size ? "LEAK" : "ok"}  ${s[0]} (${x.length} elements)${seen.size ? "\n" + [...seen].slice(0, 6).join("\n") : ""}`);
    } catch (e) { bad++; console.log(`ERROR ${s[0]}: ${e.message.split("\n")[0]}`); }
  } }));
}
await browser.close();
process.exitCode = bad ? 1 : 0;
