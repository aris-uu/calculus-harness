// STUB: only the interface of docs/ARCHITECTURE.md, so that the player compiles. The real module replaces this file; `FAKE=1` uses dev/fake instead.
import type { InputVariant } from "./data.ts";
import type { Line } from "./learn/types.ts";
export type LineVerdict =
  | { kind: "ok" } | { kind: "done" } | { kind: "nudge"; code: string }
  | { kind: "ask"; text: string; options: [string, string][] } | { kind: "side"; text: string }
  | { kind: "wrong"; tag?: string; msg?: string; step?: number } | { kind: "unsure" };
export function checkLine(_v: InputVariant, _lines: Line[], _i: number): LineVerdict { return { kind: "unsure" }; }
