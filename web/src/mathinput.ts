// Answer fields plus our own keyboard, docked at the bottom of the screen.
import { html, nothing, render, svg, type TemplateResult } from "lit";
import { MathfieldElement } from "mathlive";
import "@material/web/ripple/ripple.js";
import backspaceSvg from "@material-symbols/svg-400/rounded/backspace.svg?raw";
import checkSvg from "@material-symbols/svg-400/rounded/check.svg?raw";
import leftSvg from "@material-symbols/svg-400/rounded/chevron_left.svg?raw";
import rightSvg from "@material-symbols/svg-400/rounded/chevron_right.svg?raw";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { FUNCTIONS, padFor, type KeyId } from "./keys.ts";
import type { InputVariant } from "./math.ts";
import { tex, text } from "./tex.ts";
import "./mathinput.css";

export interface MathInput {
  values(): string[];
  focus(i?: number): void;
  nudge(field: number, code: string): void;
  setDisabled(b: boolean): void;
  destroy(): void;
}

// The fonts come with katex.min.css (tex.ts), which defines the same families; nothing is fetched by MathLive itself.
MathfieldElement.fontsDirectory = null;
MathfieldElement.soundsDirectory = null;
MathfieldElement.keypressSound = null;
MathfieldElement.plonkSound = null;
MathfieldElement.keypressVibration = false;
MathfieldElement.decimalSeparator = ",";

const NUDGE: Record<string, string> = {
  empty: "Belum lengkap",
  bracket: "Kurung belum lengkap",
  syntax: "Belum lengkap",
  letter: "Huruf ini tidak ada di soal",
  finish: "Belum selesai",
  factor: "Belum difaktorkan",
  fraction: "Tulis sebagai pecahan",
  decimal: "Tulis sebagai desimal",
  single: "Jadikan satu pecahan",
  ratden: "Penyebut masih memuat akar",
};
const ARIA: Record<KeyId, string> = {
  "+": "tambah", "-": "minus", "*": "kali", ",": "koma", "(": "buka kurung", ")": "tutup kurung",
  frac: "pecahan", pow: "pangkat", root: "akar", abs: "nilai mutlak", backspace: "hapus", left: "kiri", right: "kanan", submit: "periksa",
  pi: "pi", theta: "theta", sin: "sinus", cos: "cosinus", tan: "tangen", ln: "logaritma natural",
};
const FN = [...FUNCTIONS, "sec", "csc", "cot", "log"];
const FN_EMPTY = new RegExp(`\\\\(${FN.join("|")})(\\^(\\{[^}]*\\}|.))?\\s*\\\\left\\(\\s*(\\\\placeholder\\{\\})?\\s*\\\\right[)?]`);
const SHORTCUTS = Object.fromEntries([
  ...FN.map((f) => [f, `\\${f}\\left(#?\\right)`]),
  ["tg", "\\tan\\left(#?\\right)"], ["sqrt", "\\sqrt{#?}"], ["akar", "\\sqrt{#?}"], ["abs", "\\left|#?\\right|"], ["pi", "\\pi"], ["theta", "\\theta"],
]);

const glyph = (d: TemplateResult) => html`<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const symbol = (s: string) => html`<span class="symbol" aria-hidden="true">${unsafeHTML(s)}</span>`;
const FACE: Record<KeyId, () => unknown> = {
  "-": () => "−", "*": () => "×",
  frac: () => glyph(svg`<rect x="8.5" y="2" width="7" height="7" rx="1.5"/><path d="M5 12h14"/><rect x="8.5" y="15" width="7" height="7" rx="1.5"/>`),
  pow: () => glyph(svg`<rect x="4" y="10" width="10" height="10" rx="2"/><rect x="16" y="4" width="5.5" height="5.5" rx="1.25"/>`),
  root: () => glyph(svg`<path d="M2 13l2.5-1.5L8 20l3.5-16H22"/><rect x="13" y="9" width="8" height="9" rx="1.75"/>`),
  abs: () => glyph(svg`<path d="M4 3v18M20 3v18"/><rect x="8" y="8" width="8" height="8" rx="1.75"/>`),
  backspace: () => symbol(backspaceSvg), left: () => symbol(leftSvg), right: () => symbol(rightSvg), submit: () => symbol(checkSvg),
  pi: () => tex("\\pi"), theta: () => tex("\\theta"),
};
const kind = (k: KeyId) =>
  k === "submit" ? "submit" : /^[\d,]$/.test(k) ? "digit" : ["backspace", "left", "right"].includes(k) ? "edit" : "tool";
/** Typed characters that do the same as one of our keys. */
const CHAR: Record<string, KeyId> = { "/": "frac", ":": "frac", "^": "pow", "|": "abs", "(": "(", ")": ")", ",": ",", ".": ",", "*": "*" };
const REPEAT = new Set(["backspace", "left", "right"]);

let lastDestroyed = -Infinity;
let ids = 0;

export function mountMathInput(host: HTMLElement, variant: InputVariant, opts: { onSubmit(): void; onChange?(): void }): MathInput {
  const pad = padFor(variant), uid = `mi${ids++}`;
  const root = document.createElement("div"), board = document.createElement("div");
  root.className = "mi";
  board.className = `mi-board${pad.simple ? " simple" : ""}${performance.now() - lastDestroyed < 1000 ? "" : " enter"}`;
  board.setAttribute("role", "group");
  board.setAttribute("aria-label", "Papan tik matematika");
  let active = 0, disabled = false;

  // ---- fields ----
  const fields = variant.a.map((_, i) => {
    const mf = new MathfieldElement(), label = variant.l?.[i];
    mf.mathVirtualKeyboardPolicy = "manual";
    mf.smartMode = false;
    mf.smartFence = true;
    mf.smartSuperscript = false; // see leaveExponent
    mf.popoverPolicy = "off";
    mf.environmentPopoverPolicy = "off";
    mf.setAttribute("aria-label", label ? label.replace(/[$\\{}=_]/g, "").trim() : variant.a.length > 1 ? `Jawaban ${i + 1}` : "Jawaban");
    mf.setAttribute("aria-describedby", `${uid}-${i}`);
    mf.addEventListener("keydown", (e) => onKeydown(e, mf), { capture: true });
    mf.addEventListener("beforeinput", (e) => onText(e as InputEvent, mf), { capture: true });
    mf.addEventListener("focusin", () => { active = i; });
    mf.addEventListener("input", () => { clear(i); opts.onChange?.(); });
    mf.addEventListener("contextmenu", (e) => e.preventDefault(), { capture: true });
    return mf;
  });
  render(fields.map((mf, i) => html`
    <div class="mi-item">
      <div class="mi-field" @pointerdown=${(e: PointerEvent) => { if (!e.composedPath().includes(mf)) { e.preventDefault(); if (!disabled) mf.focus(); } }}>
        ${variant.l?.[i] ? html`<span class="mi-label" aria-hidden="true">${text(variant.l[i])}</span>` : nothing}${mf}
      </div>
      <div class="mi-nudge" id="${uid}-${i}" role="status"></div>
    </div>`), root);
  host.append(root);
  for (const mf of fields) {
    mf.menuItems = [];
    mf.inlineShortcuts = SHORTCUTS;
    mf.keybindings = mf.keybindings.filter((k) => k.ifMode !== "latex" && !JSON.stringify(k.command).includes("latex"));
  }
  const items = [...root.querySelectorAll<HTMLElement>(".mi-item")];
  const nudgedAt: string[] = [];
  const clear = (i: number) => { if (fields[i].getValue("latex") !== nudgedAt[i]) items[i].classList.remove("nudged"); }; // MathLive's input event comes late

  // ---- editing ----
  // MathLive has no public way to ask where the caret is in the formula, so this reads its model (version pinned in package.json).
  const model = (mf: MathfieldElement): any => (mf as any)._mathfield?.model;
  const atomAt = (mf: MathfieldElement): any => { const m = model(mf); return m?.at(m.position); };
  const changed = (mf: MathfieldElement) => mf.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true }));

  /** The bracket around the caret, with its function if it has one: sin(x), (x), |x|. */
  function boxAt(mf: MathfieldElement, box = atomAt(mf)?.parent): { from: number; to: number; fn: string; body: string } | null {
    const m = model(mf);
    if (box?.type !== "leftright") return null;
    const to = m.offsetOf(box), body = mf.getValue(m.offsetOf(box.firstChild), to - 1, "latex").replace(/\\placeholder\{\}/g, "").trim();
    let a = box.leftSibling;
    if (a?.type === "subsup") a = a.leftSibling;
    const fn = String(a?.command ?? "").slice(1);
    return a && FN.includes(fn) ? { from: m.offsetOf(a.leftSibling), to, fn, body } : { from: m.offsetOf(box.leftSibling), to, fn: "", body };
  }
  const emptyArg = (mf: MathfieldElement) => { const e = boxAt(mf); return e?.fn && !e.body ? e : null; };
  /** The caret is in the empty exponent of sin^▢(▢). */
  function emptyPower(mf: MathfieldElement) {
    const a = atomAt(mf), sup = a?.parent;
    if (a?.parentBranch !== "superscript" || sup.rightSibling?.type !== "leftright") return null;
    if (!sup.superscript.every((x: any) => x.type === "first" || x.type === "placeholder")) return null;
    const e = boxAt(mf, sup.rightSibling);
    return e?.fn && !e.body ? e : null;
  }
  /** The caret between a function and its bracket, sin|(x), where nothing should be typed. */
  function inGap(mf: MathfieldElement): boolean {
    const a = atomAt(mf), f = a?.type === "subsup" ? a.leftSibling : a;
    return a?.rightSibling?.type === "leftright" && FN.includes(String(f?.command ?? "").slice(1));
  }
  function step(mf: MathfieldElement, cmd: "moveToPreviousChar" | "moveToNextChar") {
    mf.executeCommand(cmd);
    if (mf.selectionIsCollapsed && inGap(mf)) mf.executeCommand(cmd);
  }
  /** x² then + or another factor continues on the line; e^… and 2^… stay up, as their exponents are often longer. */
  function leaveExponent(mf: MathfieldElement, next: string) {
    const a = atomAt(mf);
    if (a?.parentBranch !== "superscript" || !a.isLastSibling || !mf.selectionIsCollapsed) return;
    const digits = (a.parent.superscript ?? []).filter((x: any) => x.type !== "first");
    if (!digits.length || !digits.every((x: any) => /^\d$/.test(x.value))) return;
    const base = a.parent.type === "subsup" ? a.parent.leftSibling : a.parent;
    const fn = FN.includes(String(base?.command ?? "").slice(1));
    if (!fn && (base?.value === "e" || /^\d$/.test(base?.value ?? ""))) return;
    if (/^[\d,]$/.test(next)) return;
    mf.executeCommand("moveAfterParent");
    if (inGap(mf)) mf.executeCommand("moveToNextChar");
  }

  function edit(mf: MathfieldElement, k: KeyId) {
    const ins = (s: string) => mf.insert(s, { format: "latex", insertionMode: "replaceSelection", selectionMode: "placeholder" });
    if (!["backspace", "left", "right", "frac", "pow"].includes(k)) leaveExponent(mf, k);
    switch (k) {
      case "left": step(mf, "moveToPreviousChar"); return;
      case "right": step(mf, "moveToNextChar"); return;
      case "backspace": {
        const p = emptyPower(mf), b = boxAt(mf), a = atomAt(mf);
        // at the start of a bracket: takes the bracket and its function away, keeps what is inside
        const open = !p && b && (!b.body || (a.type === "first" && mf.selectionIsCollapsed)) ? b : null;
        if (p) { mf.selection = { ranges: [[p.from, p.to]] }; ins(`\\${p.fn}\\left(#?\\right)`); }
        else if (open?.body) { mf.selection = { ranges: [[open.from, open.to]] }; ins(open.body); mf.position = open.from; }
        else {
          if (open) mf.selection = { ranges: [[open.from, open.to]] };
          mf.executeCommand("deleteBackward");
        }
        return;
      }
      case "frac": ins("\\frac{#@}{#?}"); return;
      case "root": ins("\\sqrt{#?}"); return;
      case "pow": {
        const e = emptyArg(mf);
        if (e) { mf.selection = { ranges: [[e.from, e.to]] }; ins(`\\${e.fn}^{#?}\\left(#?\\right)`); }
        else if (atomAt(mf)?.type === "first") ins("#?^{#?}");
        else { mf.executeCommand("moveToSuperscript"); changed(mf); }
        return;
      }
      case "abs": {
        const a = atomAt(mf);
        if (a?.parent?.type === "leftright" && a.parent.leftDelim === "|" && a.isLastSibling && a.type !== "first") mf.executeCommand("moveAfterParent");
        else ins("\\left|#?\\right|");
        return;
      }
      case "(":
        if (!emptyArg(mf)) mf.executeCommand(["typedText", "(", { simulateKeystroke: true }] as any);
        return;
      case ")": {
        const a = atomAt(mf);
        if (a?.parent?.type === "leftright" && a.parent.rightDelim === ")" && a.isLastSibling) mf.executeCommand("moveAfterParent");
        else mf.executeCommand(["typedText", ")", { simulateKeystroke: true }] as any);
        return;
      }
      case ",": ins("{,}"); return;
      case "*": ins("\\times"); return;
      case "pi": case "theta": ins(`\\${k}`); return;
    }
    if (FN.includes(k)) ins(`\\${k}\\left(#?\\right)`);
    else mf.executeCommand(["typedText", k] as any);
  }

  let keyed = ""; // the last key that MathLive has seen itself

  function onKeydown(e: KeyboardEvent, mf: MathfieldElement) {
    if (e.isComposing) return;
    keyed = e.key;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.key === "Tab") { e.stopImmediatePropagation(); return; } // the browser moves to the next field
    if (disabled) { if (e.key === "Enter" || e.key.length === 1) stop(); return; }
    if (e.key === "Enter") { stop(); if (!e.repeat) opts.onSubmit(); return; }
    if (e.ctrlKey && !e.altKey || e.metaKey) return;
    const mod = e.shiftKey || e.altKey;
    const k = CHAR[e.key] ?? (e.key === "Dead" && e.code === "Digit6" ? "pow" : !mod && ({ ArrowLeft: "left", ArrowRight: "right", Backspace: "backspace" } as Record<string, KeyId>)[e.key]);
    if (k) { stop(); edit(mf, k); return; }
    if (e.key === "\\" || e.key === "Escape" || (e.key === " " && emptyArg(mf))) { stop(); return; }
    if (e.key.length === 1 && e.key !== " ") leaveExponent(mf, e.key);
  }

  /** Text that arrives without key events: input methods, dictation, some Android keyboards. */
  function onText(e: InputEvent, mf: MathfieldElement) {
    if (e.data === keyed) { keyed = ""; return; }
    if (!e.isTrusted || !e.data || !e.cancelable || e.inputType !== "insertText" || disabled) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    for (const c of e.data) {
      if (CHAR[c]) edit(mf, CHAR[c]);
      else if (c !== " " || !emptyArg(mf)) { if (c !== " ") leaveExponent(mf, c); mf.executeCommand(["typedText", c, { simulateKeystroke: true }] as any); }
    }
  }

  function press(k: KeyId, refocus = true) {
    if (disabled) return;
    if (k === "submit") { opts.onSubmit(); return; }
    const mf = fields[active];
    if (refocus && !mf.hasFocus()) mf.focus();
    edit(mf, k);
  }

  // ---- keyboard ----
  const key = (k: KeyId) => html`
    <button type="button" class="mi-key ${kind(k)}" data-k=${k} tabindex="-1" aria-label=${ARIA[k] ?? k}>
      <md-ripple aria-hidden="true"></md-ripple><span class="mi-face">${FACE[k]?.() ?? (/^[a-zA-Z]$/.test(k) ? tex(k) : k)}</span>
    </button>`;
  render(html`
    ${pad.context.length ? html`<div class="mi-context">${pad.context.map(key)}</div>` : nothing}
    <div class="mi-main">${pad.main.map(key)}</div>`, board);
  document.body.append(board);
  const keys = [...board.querySelectorAll<HTMLButtonElement>(".mi-key")];
  keys[0].tabIndex = 0;

  let timer = 0, held: HTMLElement | null = null, byPointer = false;
  const release = () => { clearTimeout(timer); held?.classList.remove("down"); held = null; };
  const keyOf = (e: Event) => (e.target as Element).closest<HTMLButtonElement>(".mi-key");
  board.addEventListener("pointerdown", (e) => {
    e.preventDefault(); // keeps the focus and the caret in the field
    const b = keyOf(e);
    if (!b || e.button) return;
    release();
    held = b; byPointer = true;
    b.classList.add("down");
    const k = b.dataset.k!;
    if (k === "submit") return; // on release, so that a slip can be taken back
    press(k);
    if (REPEAT.has(k)) {
      const again = () => { press(k); timer = window.setTimeout(again, 55); };
      timer = window.setTimeout(again, 400);
    }
  });
  board.addEventListener("mousedown", (e) => e.preventDefault());
  board.addEventListener("touchstart", (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  board.addEventListener("contextmenu", (e) => e.preventDefault());
  const onUp = (e: PointerEvent) => {
    const b = held;
    release();
    if (b?.dataset.k === "submit" && e.type === "pointerup" && b.contains(document.elementFromPoint(e.clientX, e.clientY))) press("submit");
    setTimeout(() => { byPointer = false; });
  };
  addEventListener("pointerup", onUp);
  addEventListener("pointercancel", onUp);
  addEventListener("blur", release);
  // Enter or Space on a key, and screen readers
  board.addEventListener("click", (e) => { const b = keyOf(e); if (b && !byPointer) press(b.dataset.k!, false); });
  board.addEventListener("keydown", (e) => {
    const i = keys.indexOf(e.target as HTMLButtonElement);
    if (i < 0 || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const a = keys[i].getBoundingClientRect(), cx = a.left + a.width / 2, cy = a.top + a.height / 2;
    const [dx, dy] = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]!;
    let best: HTMLButtonElement | null = null, d = Infinity;
    for (const b of keys) {
      const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - cx, y = r.top + r.height / 2 - cy;
      const along = x * dx + y * dy, across = Math.abs(x * dy) + Math.abs(y * dx);
      if (along > 4 && along + 3 * across < d) { d = along + 3 * across; best = b; }
    }
    if (best) { keys.forEach((b) => (b.tabIndex = -1)); best.tabIndex = 0; best.focus(); }
  });
  const fit = () => document.documentElement.style.setProperty("--mi-height", `${board.offsetHeight}px`);
  fit(); // before the first paint
  const size = new ResizeObserver(fit);
  size.observe(board);

  return {
    // an unfinished bracket "(x+1" is read as closed: the field already shows its other half
    values: () => fields.map((mf) => mf.getValue("latex").replace(/\\right\?/g, "\\right)").replace(/\\left\?/g, "\\left(")),
    focus(i = active) { active = i; fields[i]?.focus(); },
    nudge(i, code) {
      const s = fields[i].getValue("latex"), fn = s.match(FN_EMPTY)?.[1] ?? (code === "noarg" ? s.match(new RegExp(`\\\\(${FN.join("|")})`))?.[1] ?? "Fungsi" : "");
      items[i].querySelector(".mi-nudge")!.textContent = fn && (code === "empty" || code === "noarg") ? `${fn} butuh masukan` : !s.trim() ? "Belum diisi" : NUDGE[code] ?? "Belum selesai";
      items[i].classList.remove("nudged");
      void items[i].offsetWidth; // restart the motion
      items[i].classList.add("nudged");
      nudgedAt[i] = s;
      active = i;
      fields[i].focus();
    },
    setDisabled(b) {
      disabled = b;
      release();
      for (const mf of fields) { if (b) mf.blur(); mf.readOnly = b; }
      root.classList.toggle("disabled", b);
      board.inert = b;
    },
    destroy() {
      release();
      size.disconnect();
      removeEventListener("pointerup", onUp);
      removeEventListener("pointercancel", onUp);
      removeEventListener("blur", release);
      root.remove();
      board.remove();
      if (!document.querySelector(".mi-board")) document.documentElement.style.removeProperty("--mi-height");
      lastDestroyed = performance.now();
    },
  };
}
