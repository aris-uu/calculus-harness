// STUB: only the interface of docs/ARCHITECTURE.md, so that the player compiles. The real module replaces this file; `FAKE=1` uses dev/fake instead.
import type { GraphTask, PlotSpec } from "./data.ts";
export interface PlotView { set(slider: string, v: number): void; destroy(): void }
export function mountPlot(_host: HTMLElement, _g: PlotSpec, _o?: { task?: GraphTask; onChange?(value: unknown): void }): PlotView { return { set() {}, destroy() {} }; }
