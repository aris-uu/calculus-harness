import type { GraphTask, PlotSpec } from "../../src/data.ts";
import { evaluate, parse } from "../../src/math.ts";
export function mountPlot(host: HTMLElement, g: PlotSpec, o: { task?: GraphTask; onChange?(v: unknown): void } = {}) {
  const env: Record<string, number> = Object.fromEntries((g.sliders ?? []).map((s) => [s.n, s.v])), el = document.createElement("div");
  el.style.cssText = "width:100%;display:grid;gap:4px;justify-items:center";
  host.append(el);
  const [x0, x1] = g.x, [y0, y1] = g.y, X = (x: number) => ((x - x0) / (x1 - x0)) * 300, Y = (y: number) => 180 - ((y - y0) / (y1 - y0)) * 180;
  let on: number[] = [];
  const draw = () => {
    const d = (g.fns ?? []).map((f) => { const a = parse(f.e); let s = ""; for (let i = 0; i <= 150; i++) { const x = x0 + ((x1 - x0) * i) / 150; s += `${s ? "L" : "M"}${X(x).toFixed(1)} ${Y(evaluate(a, { ...env, x })).toFixed(1)}`; } return `<path class="c1" d="${s}"/>`; }).join("");
    el.firstElementChild?.remove();
    el.insertAdjacentHTML("afterbegin", `<svg class="fig" style="max-width:340px" viewBox="0 0 300 180"><line class="ax" x1="0" x2="300" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" y1="0" y2="180" x1="${X(0)}" x2="${X(0)}"/>${d}${on.map((x) => `<circle class="pt" cx="${X(x)}" cy="${Y(x ** 3 - 3 * x)}" r="6"/>`).join("")}</svg>`);
  };
  draw();
  for (const s of g.sliders ?? []) { const i = document.createElement("input"); Object.assign(i, { type: "range", min: s.min, max: s.max, step: s.step, value: s.v }); i.setAttribute("aria-label", s.n); i.style.cssText = "width:240px;height:48px;accent-color:var(--md-sys-color-primary)"; i.oninput = () => { env[s.n] = +i.value; draw(); }; el.append(i); }
  if (o.task) el.onclick = (e) => { const r = el.firstElementChild!.getBoundingClientRect(), x = Math.round((x0 + ((e.clientX - r.x) / r.width) * (x1 - x0)) * 2) / 2; on = on.includes(x) ? on.filter((y) => y !== x) : [...on, x]; draw(); o.onChange?.(on); };
  return { set(n: string, v: number) { env[n] = v; draw(); }, destroy() { el.remove(); } };
}
