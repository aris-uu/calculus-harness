// Compares every screen with Material 3: type scale, corner sizes, colour roles, contrast, touch targets, icon sizes.
// The numbers are those of node_modules/@material/web/tokens/versions/latest. What is different on purpose is in docs/ARCHITECTURE.md and marked with OK below.
// node dev/m3.mjs [address of the dev server] [width] [only screens with this in their name] [--dark] [--shots folder]
import { chromium } from "playwright-core";
import { open, prepare, screens } from "./screens.mjs";
const a = process.argv.slice(2), dark = a.includes("--dark"), at = a.indexOf("--shots"), shots = at < 0 ? "" : a[at + 1];
const [url = "http://localhost:5178", width = "390", only = ""] = a.filter((x, i) => !x.startsWith("--") && (at < 0 || i !== at + 1)), w = +width;

function measure() {
  document.getAnimations().forEach((x) => { try { x.finish(); } catch { x.cancel(); } });
  const TYPE = { "57/64": 1, "45/52": 1, "36/44": 1, "32/40": 1, "28/36": 1, "24/32": 1, "22/28": 1, "16/24": 1, "14/20": 1, "12/16": 1, "11/16": 1 }, CORNER = [0, 2, 4, 8, 12, 16, 20, 28, 32, 48], ICON = [18, 20, 24, 32, 36, 40, 48];
  // OK: formulas and their answers keep the lines and sizes that mathematics needs; the canvas map zooms; handles and marks on a plot are data; seven days share the width of a phone; the name of the app on the sign-in page is a wordmark
  const MATH = ".prompt, .edit .now, .edit .seen .scroll, .idea, .pv-idea, .ask, .opt, .line, .mline, .k .fit", OK = ".node, .plot-h, .plot-m, .plot-grip, .k-badge, .k-badge *, .scene h1", TYPED = { "16/28": 1, "22/34": 1, "24/38": 1 };
  const probe = document.body.appendChild(document.createElement("i")), LEVELS = [1, 2, 3, 4].map((n) => { probe.style.boxShadow = `var(--el${n})`; return getComputedStyle(probe).boxShadow; }); probe.remove();
  const root = getComputedStyle(document.documentElement), cv = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true });
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = "#000"; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); return [...cv.getImageData(0, 0, 1, 1).data]; };
  const roles = new Set([...document.documentElement.style].filter((k) => k.startsWith("--md-sys-color")).map((k) => rgba(root.getPropertyValue(k)).join()));
  const lum = ([r, g, b]) => { const f = (x) => ((x /= 255) <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4); return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const over = (t, u) => { const k = t[3] / 255; return [0, 1, 2].map((i) => t[i] * k + u[i] * (1 - k)).concat(255); };
  const up = (e) => e.assignedSlot ?? e.parentElement ?? e.getRootNode().host;
  const ground = (e) => { const l = []; for (let x = e; x; x = up(x)) { const c = rgba(getComputedStyle(x).backgroundColor); if (c[3]) { l.push(c); if (c[3] === 255) break; } } return l.reverse().reduce((u, t) => over(t, u), [255, 255, 255, 255]); };
  const fade = (e) => { let o = 1; for (let x = e; x; x = up(x)) o *= +getComputedStyle(x).opacity; return o; };
  const out = new Map(), say = (kind, e, what) => { const p = e.closest("[class]:not(md-icon)"), n = `${p && p !== e ? `.${[...p.classList].join(".")} ` : ""}${e.localName}${e.classList.length ? `.${[...e.classList].join(".")}` : ""}`, k = `${kind}  ${n}: ${what}`; out.set(k, (out.get(k) ?? 0) + 1); };
  for (const e of document.querySelectorAll("body *")) {
    if (e.closest(".katex, svg, math-field, script, style, vite-error-overlay, .vh, .sr, .paper, .fig, .plot-svg") || !e.checkVisibility({ checkOpacity: true })) continue;
    const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
    const md = e.localName.startsWith("md-"), words = [...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim()), off = e.closest(":disabled, [disabled], [inert]");
    if (words && !md && !/KaTeX/.test(s.fontFamily) && !e.closest(OK)) {
      const size = parseFloat(s.fontSize), line = parseFloat(s.lineHeight);
      if (!TYPE[`${size}/${line}`] && !(TYPED[`${size}/${line}`] && e.closest(MATH))) say("type", e, `${size}/${line}`);
      if (!["400", "500", "600", "700"].includes(s.fontWeight)) say("weight", e, s.fontWeight);
    }
    if (words && !off) { // text on what is behind it
      const g = ground(e), c = rgba(s.color); c[3] *= fade(e); const f = over(c, g), [x, y] = [lum(f), lum(g)].sort((p, q) => q - p), r = (x + 0.05) / (y + 0.05), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
      if (r < (big ? 3 : 4.5)) say("contrast", e, r.toFixed(2));
      if (!roles.has(rgba(s.color).join()) && !e.closest(OK)) say("colour", e, `text ${s.color}`);
    }
    if (!md) {
      const bg = rgba(s.backgroundColor); if (bg[3] && !roles.has(bg.join()) && !e.closest(".track, .target")) say("colour", e, `ground ${s.backgroundColor}`);
      const line = bg[3] || s.borderTopWidth !== "0px" || s.boxShadow !== "none" || s.overflow !== "visible";
      if (line) for (const k of ["TopLeft", "TopRight", "BottomLeft", "BottomRight"]) { const r = parseFloat(s[`border${k}Radius`]); if (!s[`border${k}Radius`].includes("%") && !CORNER.includes(r) && r < Math.min(b.width, b.height) / 2 - 0.5) { say("corner", e, `${r}`); break; } }
      if (s.boxShadow !== "none" && !/inset/.test(s.boxShadow) && !e.closest(OK) && !LEVELS.includes(s.boxShadow)) say("shadow", e, s.boxShadow.slice(0, 70));
    }
    if (e.localName === "md-icon" || (e.localName === "svg" && !e.closest(".plot, .mark"))) { if (!ICON.includes(Math.round(b.width)) && !e.closest(OK)) say("icon", e, `${b.width}`); }
    if (e.matches("a[href], button, input, select, summary, [role=button], [role=radio], [tabindex='0'], md-filled-button, md-filled-tonal-button, md-outlined-button, md-text-button, md-icon-button, md-filled-tonal-icon-button") && !e.closest("md-tabs, md-list, .btns, .wdays") && !e.closest(OK)) {
      const a = getComputedStyle(e, "::after"), more = a.content !== "none" && a.position === "absolute" ? Math.max(0, -parseFloat(a.top)) * 2 : 0;
      const h = md ? Math.max(b.height, 48) : b.height + more, wd = md ? Math.max(b.width, 48) : b.width;
      if (h < 47.5 || wd < 47.5) say("target", e, `${Math.round(b.width)}x${Math.round(b.height)}`);
      if (!md && e.matches("a, button") && !e.querySelector("md-ripple") && !e.matches(".mi-key, .ws button, header a")) say("state", e, "no ripple inside");
    }
  }
  if (document.documentElement.scrollWidth > innerWidth) out.set(`wide  page ${document.documentElement.scrollWidth} > ${innerWidth}`, 1);
  return [...out];
}
const browser = await chromium.launch({ channel: "chrome" }), id = await prepare(browser, url), all = new Map();
const todo = screens(id).filter(([n]) => !only || n.includes(only)); let failed = 0;
await Promise.all([1, 2, 3, 4, 5, 6].map(async () => { for (let s; (s = todo.shift());) {
  try {
    const p = await open(browser, url, id, s, w, { colorScheme: dark ? "dark" : "light" });
    for (const [k] of await p.evaluate(measure)) all.set(k, [...(all.get(k) ?? []), s[0]]);
    if (shots) await p.screenshot({ path: `${shots}/${s[0].replace(/ /g, "-")}-${w}${dark ? "-dark" : ""}.png` });
    await p.context().close();
  } catch (e) { failed++; console.log(`ERROR ${s[0]}: ${e.message.split("\n")[0]}`); }
} }));
await browser.close();
for (const [k, on] of [...all].sort()) console.log(`${k}   [${on.slice(0, 4).join(", ")}${on.length > 4 ? ` +${on.length - 4}` : ""}]`);
console.log(`${all.size} differences`);
process.exitCode = all.size || failed ? 1 : 0;
