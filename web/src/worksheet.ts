// STUB: only the interface of docs/ARCHITECTURE.md, so that the player compiles. The real module replaces this file; `FAKE=1` uses dev/fake instead.
import type { InputVariant } from "./data.ts";
import type { Line } from "./learn/types.ts";
import type { LineVerdict } from "./lines.ts";
export interface WorksheetView { lines(): Line[]; mark(i: number, v: LineVerdict | null): void; focus(i?: number): void; setDisabled(b: boolean): void; destroy(): void }
export function mountWorksheet(_host: HTMLElement, _v: InputVariant, _o: { lines?: Line[]; live: boolean; onLine(i: number): void; onChange(): void }): WorksheetView { throw new Error("worksheet.ts: stub"); }
