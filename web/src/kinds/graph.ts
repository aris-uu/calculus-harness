// graph: answer on a plot. The plot does the work; see plot.ts.
import type { GraphVariant } from "../data.ts";
import { mountPlot } from "../plot.ts";
import { mine, type KindOpts, type KindView } from "./ui.ts";

export function mountGraph(host: HTMLElement, v: GraphVariant, o: KindOpts): KindView {
  const p = mountPlot(host, v.g, { task: v.task, onChange: () => o.onChange() });
  let off = false;
  const key = (e: KeyboardEvent) => { if (!off && e.key === "Enter" && mine(e, host) && p.value() !== null) { e.preventDefault(); o.onSubmit(); } };
  addEventListener("keydown", key);
  return {
    value: p.value, draft: p.value, set: p.setValue,
    setDisabled(b) { off = b; p.setDisabled(b); },
    reveal() { off = true; p.reveal(); },
    destroy() { removeEventListener("keydown", key); p.destroy(); },
  };
}
