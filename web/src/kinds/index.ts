// STUB: only the interface of docs/ARCHITECTURE.md, so that the player compiles. The real module replaces this file; `FAKE=1` uses dev/fake instead.
import type { Variant } from "../data.ts";
import type { QKind } from "../engine.ts";
export interface KindView { value(): unknown | null; set(value: unknown): void; setDisabled(b: boolean): void; reveal(): void; destroy(): void }
export interface KindVerdict { out: "right" | "wrong"; tag?: string; msg?: string }
export function mountKind(_host: HTMLElement, _kind: QKind, _v: Variant, _o: { seed: number; onChange(): void; onSubmit(): void }): KindView { throw new Error("kinds: stub"); }
export function checkKind(_kind: QKind, _v: Variant, _value: unknown): KindVerdict { throw new Error("kinds: stub"); }
