// All questions without typing, one interface. checkKind lives in check.ts, which also runs in Node (this file loads styles and components).
import "./kinds.css";
import type { ChoiceVariant, FlawVariant, GraphVariant, LineVariant, MatchVariant, OrderVariant, SignsVariant, TapVariant, Variant } from "../data.ts";
import type { QKind } from "../engine.ts";
import { mountGraph } from "./graph.ts";
import { mountMatch } from "./match.ts";
import { mountNumline } from "./numline.ts";
import { mountOrder } from "./order.ts";
import { mountFlaw, mountMc } from "./pick.ts";
import { mountSigns } from "./signs.ts";
import { mountTap } from "./tap.ts";
import type { KindOpts, KindView } from "./ui.ts";

export { checkKind, type KindValue, type KindVerdict } from "./check.ts";
export type { KindOpts, KindView } from "./ui.ts";

/** The place to answer; the prompt, the figure and the buttons belong to the caller. */
export function mountKind(host: HTMLElement, kind: QKind, v: Variant, o: KindOpts): KindView {
  const d = document.createElement("div");
  d.className = `k k-${kind}`;
  host.replaceChildren(d);
  const view = ((): KindView => {
    switch (kind) {
      case "mc": return mountMc(d, v as ChoiceVariant, o);
      case "tap": return mountTap(d, v as TapVariant, o);
      case "flaw": return mountFlaw(d, v as FlawVariant, o);
      case "order": return mountOrder(d, v as OrderVariant, o);
      case "match": return mountMatch(d, v as MatchVariant, o);
      case "signs": return mountSigns(d, v as SignsVariant, o);
      case "numline": return mountNumline(d, v as LineVariant, o);
      case "graph": return mountGraph(d, v as GraphVariant, o);
      case "input": throw new Error("typed answers use worksheet.ts");
    }
  })();
  return { ...view, destroy() { view.destroy(); d.remove(); } };
}
