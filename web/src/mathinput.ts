// Answer fields plus our own keyboard, docked at the bottom of the screen.
import { html, nothing, render, svg, type TemplateResult } from "lit";
import { MathfieldElement } from "mathlive";
import backspaceSvg from "@material-symbols/svg-400/rounded/backspace.svg?raw";
import checkSvg from "@material-symbols/svg-400/rounded/check.svg?raw";
import leftSvg from "@material-symbols/svg-400/rounded/chevron_left.svg?raw";
import rightSvg from "@material-symbols/svg-400/rounded/chevron_right.svg?raw";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { L } from "./i18n.ts";
import { MORE, FUNCTIONS, padFor, type KeyId } from "./keys.ts";
import type { InputVariant, Verdict } from "./math.ts";
import { tex, text } from "./tex.ts";
import "./mathinput.css";

export interface MathInput {
  values(): string[];
  field(i: number): MathfieldElement;
  resize(count: number): void;
  insert(s: string): void;
  focus(i?: number): void;
  nudge(field: number, code: string): void;
  /** Marks the boxes to change and goes to the first of them. */
  mark(bad: number[]): void;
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

export const NUDGE: Record<string, string> = {
  constant: L("Tambahkan + C", "Add + C"),
  dx: L("Tambahkan dx atau du", "Add dx or du"),
  bounds: L("Isi batas integralnya", "Fill in the bounds"),
  substitution: L("Tulis substitusinya dulu", "Write the substitution first"),
  ask: L("Tambahkan kurung supaya jelas", "Add brackets to make it clear"),
  unsure: L("Belum bisa diperiksa", "Can't check this yet"),
  noarg: L("Isi dulu fungsinya", "Fill in the function"),
  empty: L("Belum lengkap", "Not finished yet"),
  bracket: L("Lengkapi kurungnya", "Complete the brackets"),
  syntax: L("Belum lengkap", "Not finished yet"),
  letter: L("Huruf ini tidak ada di soal", "This letter is not in the question"),
  finish: L("Hitung sampai selesai", "Finish the calculation"),
  factor: L("Faktorkan dulu", "Factor it first"),
  frontsign: L("Letakkan tanda negatif di depan pecahan", "Put the minus sign in front of the fraction"),
  fraction: L("Tulis sebagai pecahan", "Write it as a fraction"),
  decimal: L("Tulis sebagai desimal", "Write it as a decimal"),
  single: L("Jadikan satu pecahan", "Combine into one fraction"),
  primes: L("Pecah lagi sampai semua faktornya prima", "Keep splitting until every factor is prime"),
  ratden: L("Hilangkan akar di penyebut", "Remove the root from the denominator"),
};
export function formFeedback(reason: Extract<Verdict, { kind: "wrong" }>["reason"]) {
  if (reason === "lowest") return L("Nilainya sudah sama, tetapi pecahannya belum paling sederhana.", "The value is right, but the fraction isn't in lowest terms yet.");
  if (reason === "signed") return L("Dua tanda negatif jadi positif. Kalau hanya ada satu, tulis di depan pecahan.", "Two negatives make a positive. Put a single minus sign in front of the fraction.");
}
const ARIA: Record<KeyId, string> = {
  more: L("Simbol lainnya","More symbols"), back: L("Angka","Numbers"), next: L("Baris berikutnya","Next line"),
  functions: L("Fungsi","Functions"), calculus: L("Kalkulus","Calculus"), letters: L("Huruf","Letters"),
  int: L("Integral","Integral"), defint: L("Integral tentu","Definite integral"), bounds: L("Evaluasi di batas","Evaluate at bounds"),
  constant: L("Tambah konstanta","Add constant"), diff: "d/dx", dy: "dy/dx", prime: "y′", doublePrime: "y″", fprime: "f′(x)",
  infty: L("Tak hingga","Infinity"), "-infty": L("Negatif tak hingga","Negative infinity"), plusSide: "⁺", minusSide: "⁻",
  "+": L("tambah", "plus"), "-": L("minus", "minus"), "*": L("kali", "times"), ",": L("koma", "decimal point"), "(": L("buka kurung", "open parenthesis"), ")": L("tutup kurung", "close parenthesis"),
  frac: L("pecahan", "fraction"), pow: L("pangkat", "power"), root: L("akar", "root"), abs: L("nilai mutlak", "absolute value"), backspace: L("hapus", "delete"), left: L("kiri", "left"), right: L("kanan", "right"), submit: L("periksa", "check"),
  pi: L("pi", "pi"), theta: L("theta", "theta"), sin: L("sinus", "sine"), cos: L("cosinus", "cosine"), tan: L("tangen", "tangent"), ln: L("logaritma natural", "natural logarithm"),
};
const TEMPLATES: Record<string,string> = {
  lim: "\\lim_{x\\to #?}", infty:"\\infty", "-infty":"-\\infty", plusSide:"^{+}", minusSide:"^{-}", DNE:"\\mathrm{DNE}",
  diff:"\\frac{d}{dx}", dy:"\\frac{dy}{dx}", prime:"y'", doublePrime:"y''", fprime:"f'(x)",
  int:"\\int ", defint:"\\int_{#?}^{#?}", bounds:"\\left[#?\\right]_{#?}^{#?}", dx:"\\,dx",du:"\\,du",constant:"+C",
  exp:"e^{#?}", le:"\\le",ge:"\\ge",ne:"\\ne",
};
const FN = [...FUNCTIONS, "sec", "csc", "cot", "log"];
const FN_EMPTY = new RegExp(`\\\\(${FN.join("|")})(\\^(\\{[^}]*\\}|.))?\\s*\\\\left\\(\\s*(\\\\placeholder\\{\\})?\\s*\\\\right[)?]`);
const SHORTCUTS = Object.fromEntries([
  ...FN.map((f) => [f, `\\${f}\\left(#?\\right)`]),
  ["int","\\int "], ["lim",TEMPLATES.lim], ["infty","\\infty"], ["ctg","\\cot\\left(#?\\right)"], ["cosec","\\csc\\left(#?\\right)"],
  ["tg", "\\tan\\left(#?\\right)"], ["sqrt", "\\sqrt{#?}"], ["akar", "\\sqrt{#?}"], ["abs", "\\left|#?\\right|"], ["pi", "\\pi"], ["theta", "\\theta"],
]);

const glyph = (d: TemplateResult) => html`<svg class="glyph" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const symbol = (s: string) => html`<span class="symbol" aria-hidden="true">${unsafeHTML(s)}</span>`;
const FACE: Record<KeyId, () => unknown> = {
  more: () => "•••", back: () => "123", functions: () => tex("f(x)"), calculus: () => tex("\\int"), letters: () => "abc",
  next: () => glyph(svg`<path d="M20 5v10H4m6-6-6 6 6 6"/>`), defint: () => tex("\\int_{\\square}^{\\square}"),
  bounds: () => tex("[\\,]_{\\square}^{\\square}"), lim: () => tex("\\lim"), exp: () => tex("e^x"),
  "-": () => "−", "*": () => "×",
  frac: () => glyph(svg`<rect x="8.5" y="2" width="7" height="7" rx="1.5"/><path d="M5 12h14"/><rect x="8.5" y="15" width="7" height="7" rx="1.5"/>`),
  pow: () => glyph(svg`<rect x="4" y="10" width="10" height="10" rx="2"/><rect x="16" y="4" width="5.5" height="5.5" rx="1.25"/>`),
  root: () => glyph(svg`<path d="M2 13l2.5-1.5L8 20l3.5-16H22"/><rect x="13" y="9" width="8" height="9" rx="1.75"/>`),
  abs: () => glyph(svg`<path d="M4 3v18M20 3v18"/><rect x="8" y="8" width="8" height="8" rx="1.75"/>`),
  backspace: () => symbol(backspaceSvg), left: () => symbol(leftSvg), right: () => symbol(rightSvg), submit: () => symbol(checkSvg),
  pi: () => tex("\\pi"), theta: () => tex("\\theta"),
};
const kind = (k: KeyId) =>
  k === "submit" || k === "next" ? "submit" : /^[\d,]$/.test(k) ? "digit" : ["backspace", "left", "right"].includes(k) ? "edit" : "tool";
/** Typed characters that do the same as one of our keys. */
const CHAR: Record<string, KeyId> = { "/": "frac", ":": "frac", "^": "pow", "|": "abs", "(": "(", ")": ")", ",": ",", ".": ",", "*": "*" };
const REPEAT = new Set(["backspace", "left", "right"]);

export type ShapeNode =
  | { t: "text"; s: string }
  | { t: "box" }
  | { t: "break" }
  | { t: "frac"; num: ShapeNode[]; den: ShapeNode[] }
  | { t: "sup"; body: ShapeNode[] }
  | { t: "rad"; idx?: string; body: ShapeNode[] };

function readGroup(s: string, pos: number) {
  if (s[pos] !== "{") return;
  let depth = 1;
  for (let i = pos + 1; i < s.length; i++) {
    if (s[i] === "\\") i++;
    else if (s[i] === "{") depth++;
    else if (s[i] === "}" && --depth === 0) return { body: s.slice(pos + 1, i), end: i + 1 };
  }
}

/** Leave complete formulas to KaTeX. Only open groups that need editable fields. */
export function parseShape(shape: string): ShapeNode[] {
  return parse(shape, true);
  function parse(s: string, top: boolean): ShapeNode[] {
    const nodes: ShapeNode[] = [];
    const tokens = /\\square ?|\\quad(?![a-zA-Z])|\\[dt]?frac|\\sqrt(?:\[([^\]]*)\])?|\^|[{}]/g;
    let start = 0, depth = 0;
    function emit(end: number, node: ShapeNode) {
      if (end > start) nodes.push({ t: "text", s: s.slice(start, end) });
      nodes.push(node);
      start = tokens.lastIndex;
    }
    for (let m; (m = tokens.exec(s));) {
      const token = m[0];
      if (token === "{") depth++;
      else if (token === "}") depth--;
      else if (token.startsWith("\\square")) emit(m.index, { t: "box" });
      else if (token === "\\quad") {
        if (top && !depth) emit(m.index, { t: "break" });
      } else {
        const a = readGroup(s, tokens.lastIndex);
        if (!a) continue;
        if (token.endsWith("frac")) {
          const b = readGroup(s, a.end);
          if (!b) continue;
          tokens.lastIndex = b.end;
          if (a.body.includes("\\square") || b.body.includes("\\square"))
            emit(m.index, { t: "frac", num: parse(a.body, false), den: parse(b.body, false) });
        } else {
          tokens.lastIndex = a.end;
          if (!a.body.includes("\\square")) continue;
          const body = parse(a.body, false);
          emit(m.index, token === "^" ? { t: "sup", body } : { t: "rad", ...(m[1] ? { idx: m[1] } : {}), body });
        }
      }
    }
    if (start < s.length) nodes.push({ t: "text", s: s.slice(start) });
    return nodes;
  }
}

let lastDestroyed = -Infinity;
let ids = 0;
let collapsed = false; // shared across questions in this tab

/** instant: the caller takes a right answer by itself, so there is no key to confirm. shape: a line of LaTeX with a \square for each field, which then stand in it as boxes. */
export function mountMathInput(host: HTMLElement, variant: InputVariant, opts: { onSubmit(): void; onChange?(i: number): void; onFocus?(i: number): void; topic?: string; worksheet?: boolean; instant?: boolean; shape?: string }): MathInput {
  const shape = opts.shape === undefined ? undefined : parseShape(opts.shape), tail = document.createElement("div"); tail.className = "mi-nudge"; tail.setAttribute("role", "status");
  const pad = padFor(variant,opts.topic,opts.worksheet), uid = `mi${ids++}`;
  const root = document.createElement("div"), board = document.createElement("div");
  root.className = shape ? "mi boxes" : "mi";
  board.className = `mi-board${pad.simple ? " simple" : ""}${opts.instant ? " instant" : ""}${performance.now() - lastDestroyed < 1000 ? "" : " enter"}`;
  board.setAttribute("role", "group");
  board.setAttribute("aria-label", L("Papan tik matematika","Math keyboard"));
  let active = 0, disabled = false;

  // ---- fields ----
  const fields: MathfieldElement[] = [], items: HTMLElement[] = [];
  const nudgedAt: string[] = [];
  /** What stands between two boxes. The empty groups give signs their usual spacing. */
  function span(parent: HTMLElement, name: string) {
    const el = document.createElement("span");
    el.className = name;
    parent.append(el);
    return el;
  }
  function piece(s: string, parent: HTMLElement = root) {
    if (s.trim()) render(tex("{}" + s + "{}"), span(parent, "mi-piece"));
  }
  function addField(i: number, parent: HTMLElement = root) {
    const mf = new MathfieldElement(), label = opts.worksheet || shape ? undefined : variant.l?.[i];
    mf.mathVirtualKeyboardPolicy = "manual";
    mf.smartMode = false;
    mf.smartFence = true;
    mf.smartSuperscript = false; // see leaveExponent
    mf.popoverPolicy = "off";
    mf.environmentPopoverPolicy = "off";
    mf.setAttribute("aria-label", label?.replace(/[$\\{}=_\s]/g, "") ? label.replace(/[$\\{}=_]/g, "").trim() : opts.worksheet ? L(`Baris ${i+1}`, `Line ${i+1}`) : shape ? L(`Kotak ${i+1} dari ${variant.a.length}`, `Box ${i+1} of ${variant.a.length}`) : variant.a.length > 1 ? L(`Jawaban ${i+1}`,`Answer ${i+1}`) : L("Jawaban","Answer"));
    mf.setAttribute("aria-describedby", `${uid}-${i}`);
    mf.addEventListener("keydown", (e) => onKeydown(e, mf), { capture: true });
    mf.addEventListener("beforeinput", (e) => onText(e as InputEvent, mf), { capture: true });
    mf.addEventListener("focusin", () => { active = i; opts.onFocus?.(i); });
    mf.addEventListener("input", () => { if (fields[i] === mf) { clear(i); opts.onChange?.(i); } });
    mf.addEventListener("contextmenu", (e) => e.preventDefault(), { capture: true });
    fields.push(mf);
    const item = document.createElement("div");
    item.className = "mi-item";
    items.push(item);
    render(html`
      <div class="mi-field" @pointerdown=${(e: PointerEvent) => { if (!e.composedPath().includes(mf)) { e.preventDefault(); if (!disabled) mf.focus(); } }}>
        ${label ? html`<span class="mi-label" aria-hidden="true">${text(label)}</span>` : nothing}${mf}
      </div>
      <div class="mi-nudge" id="${uid}-${i}" role="status"></div>
    `, item);
    parent.append(item);
    track(mf,mf);
    mf.menuItems = [];
    mf.inlineShortcuts = SHORTCUTS;
    mf.keybindings = mf.keybindings.filter((k) => k.ifMode !== "latex" && !JSON.stringify(k.command).includes("latex"));
  }
  function resize(count: number) {
    while (fields.length > count) { fields.pop(); items.pop()?.remove(); nudgedAt.pop(); }
    while (fields.length < count) addField(fields.length);
    active = Math.min(count-1,active);
  }
  const clear = (i: number) => { if (fields[i].getValue("latex") !== nudgedAt[i]) { items[i].classList.remove("nudged", "bad"); if (shape) root.classList.remove("nudged"); } }; // MathLive's input event comes late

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
      // past the end of a box the arrows go on to the next one
      case "left": if (shape && !mf.position && active) { turnTo(active - 1); fields[active].position = fields[active].lastOffset; } else step(mf, "moveToPreviousChar"); return;
      case "right": if (shape && mf.position === mf.lastOffset && active < fields.length - 1) { turnTo(active + 1); fields[active].position = 0; } else step(mf, "moveToNextChar"); return;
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
      case "root": ins(mf.selectionIsCollapsed ? "\\sqrt{#?}" : "\\sqrt{#0}"); return;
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
        if (!mf.selectionIsCollapsed && !emptyArg(mf) && !mf.getValue(mf.selection,"latex").includes("\\placeholder")) { ins("\\left(#0\\right)"); return; }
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
    if (TEMPLATES[k]) ins(TEMPLATES[k]);
    else if (["asinh","acosh","atanh"].includes(k)) ins(`\\operatorname{${k}}\\left(#?\\right)`);
    else if (FN.includes(k)) ins(`\\${k}\\left(#?\\right)`);
    else mf.executeCommand(["typedText", k] as any);
  }

  const turnTo = (i: number) => { active = i; fields[i].focus(); };
  /** In a line with boxes, "done" goes to the next empty one first. */
  function submit() {
    if (shape && fields[active].getValue("latex").trim()) {
      const n = fields.length, next = Array.from({ length: n - 1 }, (_, k) => (active + k + 1) % n).find((i) => !fields[i].getValue("latex").trim() || items[i].classList.contains("bad"));
      if (next !== undefined) return turnTo(next);
    }
    opts.onSubmit();
  }

  let keyed = ""; // the last key that MathLive has seen itself

  function onKeydown(e: KeyboardEvent, mf: MathfieldElement) {
    if (e.isComposing) return;
    keyed = e.key;
    const stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    if (e.key === "Tab") { e.stopImmediatePropagation(); return; } // the browser moves to the next field
    if (disabled) { if (e.key === "Enter" || e.key.length === 1) stop(); return; }
    if (e.key === "Enter") {
      if (mf.mode === "latex") return; // MathLive completes the command
      stop();
      const atom = atomAt(mf);
      if (e.repeat || atom?.type === "placeholder" || /\\placeholder\b|\\sqrt(?:\[[^\]]*\])?\{\s*\}/.test(mf.getValue("latex"))) return;
      if (atom?.type === "first" && atom.parent?.type !== "root" && atom.isLastSibling) return;
      submit();
      return;
    }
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

  // A tap directly on ink selects that atom. Empty space stays available for
  // caret placement. Dragging moves by model positions, including inside slots.
  function track(el: HTMLElement, field?: MathfieldElement) {
    let last = 0, lastX = 0;
    el.addEventListener("pointerdown", e => {
      if (disabled || e.button || !e.isPrimary) return;
      const mf = field ?? fields[active];
      const m = model(mf);
      if (!m) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      mf.focus();
      const hit = field ? mf.getOffsetFromPoint(e.clientX,e.clientY) : mf.position;
      const origin = Math.max(0,hit);
      let axis: "x" | "y" | undefined;
      if (!field) gripDragged = false;
      el.setPointerCapture(e.pointerId);
      const move = (ev: PointerEvent) => {
        const dx = ev.clientX-e.clientX, dy = ev.clientY-e.clientY;
        if (!axis) {
          if (!field && desktop.matches && Math.abs(dy) >= 6 && Math.abs(dy) > Math.abs(dx)) axis = "y";
          else if (Math.abs(dx) >= 6) axis = "x";
          else return;
        }
        if (axis === "y") return;
        mf.position = Math.max(0,Math.min(mf.lastOffset,origin+Math.round(dx/13)));
      };
      const finish = (ev: PointerEvent) => {
        el.removeEventListener("pointermove",move);
        el.removeEventListener("pointerup",finish);
        el.removeEventListener("pointercancel",finish);
        if (ev.type === "pointercancel") return;
        if (!field) {
          move(ev);
          gripDragged = !!axis;
          const dy = ev.clientY - e.clientY;
          if (axis === "y" && (collapsed ? dy <= -24 : dy >= 24)) togglePad();
          return;
        }
        if (axis) return;
        const double = performance.now()-last < 400 && Math.abs(lastX-e.clientX)<24;
        last = performance.now(); lastX = e.clientX;
        mf.position = origin;
        const index = [origin,origin+1].find(i => {
          if (!i || i>mf.lastOffset) return false;
          const r = mf.getElementInfo(i)?.bounds;
          return r && e.clientX>=r.left-1 && e.clientX<=r.right+1 && e.clientY>=r.top-3 && e.clientY<=r.bottom+3;
        });
        if (index == null) return;
        let a = m.at(index);
        if (double && a.parent?.type !== "root") a = a.parent;
        if (!a || a.type === "first" || !a.leftSibling) return;
        const box = boxAt(mf,a);
        mf.selection = {ranges:[[box?.from ?? m.offsetOf(a.leftSibling),m.offsetOf(a)]]};
      };
      el.addEventListener("pointermove",move);
      el.addEventListener("pointerup",finish);
      el.addEventListener("pointercancel",finish);
    },true);
  }
  host.append(root);
  function renderShape(nodes: ShapeNode[], parent: HTMLElement) {
    for (const n of nodes) {
      switch (n.t) {
        case "text": piece(n.s, parent); break;
        case "break": span(parent, "mi-break"); break;
        case "box": addField(fields.length, parent); break;
        case "frac": {
          const frac = span(parent, "mi-frac");
          renderShape(n.num, span(frac, "mi-num"));
          span(frac, "mi-bar").setAttribute("aria-hidden", "true");
          renderShape(n.den, span(frac, "mi-den"));
          break;
        }
        case "sup": renderShape(n.body, span(parent, "mi-sup")); break;
        case "rad": {
          const rad = span(parent, "mi-rad");
          if (n.idx) renderShape(parseShape(n.idx), span(rad, "mi-rad-index"));
          const sign = span(rad, "mi-rad-sign");
          sign.setAttribute("aria-hidden", "true");
          render(html`<svg viewBox="0 0 24 50" preserveAspectRatio="none"><path d="M1 30 L6 27 L12 47 L22 1 H24" fill="none" stroke="currentColor" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`, sign);
          renderShape(n.body, span(rad, "mi-rad-body"));
          break;
        }
      }
    }
  }
  if (shape) {
    renderShape(shape, root);
    root.append(tail);
  } else resize(opts.worksheet ? 1 : variant.a.length);
  function press(k: KeyId, refocus = true) {
    if (disabled) return;
    if (k === "submit" || k === "next") { submit(); return; }
    if (["more","back",...tabs].includes(k)) {
      show(k === "more" ? 0 : tabs.indexOf(k));
      if (!refocus) keys[0].focus();
      return;
    }
    const mf = fields[active];
    if (refocus && !mf.hasFocus()) mf.focus();
    edit(mf, k);
    if (page >= 0 && !REPEAT.has(k)) { show(-1); if (!refocus) keys[0].focus(); }
  }

  // ---- keyboard ----
  const key = (k: KeyId) => html`
    <button type="button" class="mi-key ${kind(k)}" data-k=${k} tabindex="-1" aria-label=${ARIA[k] ?? k} title=${ARIA[k] ?? k}>
      <span class="mi-face">${FACE[k]?.() ?? (TEMPLATES[k] ? tex(TEMPLATES[k]) : /^[a-zA-Z]$/.test(k) ? tex(k) : k)}</span>
    </button>`;
  const tabs = ["functions","calculus","letters"];
  let keys: HTMLButtonElement[] = [], page = -1;
  const grip = document.createElement("div");
  const desktop = matchMedia("(min-width: 840px) and (pointer: fine)");
  let gripDragged = false;
  grip.className = "mi-grip";
  track(grip);
  grip.addEventListener("click", e => {
    if (!gripDragged || !e.detail) togglePad();
  });
  grip.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    e.stopPropagation();
    if (!e.repeat) togglePad();
  });
  function togglePad() {
    if (!desktop.matches) return;
    collapsed = !collapsed;
    syncGrip();
    fit();
  }
  function syncGrip() {
    board.classList.toggle("collapsed", desktop.matches && collapsed);
    if (!desktop.matches) {
      for (const attr of ["role", "tabindex", "aria-expanded", "aria-label", "title"]) grip.removeAttribute(attr);
      return;
    }
    grip.setAttribute("role", "button");
    grip.tabIndex = 0;
    grip.setAttribute("aria-expanded", String(!collapsed));
    grip.title = collapsed ? L("Tampilkan papan tik", "Show keypad") : L("Sembunyikan papan tik", "Hide keypad");
    grip.setAttribute("aria-label", grip.title);
  }
  desktop.addEventListener("change", syncGrip);
  syncGrip();
  function show(index: number) {
    page = index;
    const row = page < 0 ? pad.context : ["back",...tabs,"left","right"];
    render(html`${grip}
      ${row.length ? html`<div class="mi-context">${row.map(key)}</div>` : nothing}
      <div class="mi-main">${(MORE[page] ?? pad.main).map(key)}</div>`,board);
    board.classList.toggle("mi-more",page>=0);
    keys = [...board.querySelectorAll<HTMLButtonElement>(".mi-key")];
    keys.forEach((b,i) => { b.tabIndex = -1; b.classList.toggle("current",page>=0 && i===page+1); }); // the buttons are reused between pages
    keys[0].tabIndex = 0;
  }
  show(-1);
  document.body.append(board);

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
    if (k === "submit" || k === "next") return; // on release, so that a slip can be taken back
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
    if (b && ["submit","next"].includes(b.dataset.k!) && e.type === "pointerup" && b.contains(document.elementFromPoint(e.clientX, e.clientY))) press(b.dataset.k!);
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
    field: i => fields[i], resize,
    insert(s) {
      if (disabled) return;
      const mf = fields[active];
      mf.focus();
      mf.insert(s,{format:"latex",selectionMode:"after"});
    },
    values: () => fields.map((mf) => mf.getValue("latex").replace(/\\right\?/g, "\\right)").replace(/\\left\?/g, "\\left(")),
    focus(i = active) {
      if (active !== i) fields[active]?.blur();
      active = i;
      fields[i]?.focus();
    },
    nudge(i, code) {
      const s = fields[i].getValue("latex"), fn = s.match(FN_EMPTY)?.[1] ?? (code === "noarg" ? s.match(new RegExp(`\\\\(${FN.join("|")})`))?.[1] ?? L("Fungsi","Function") : "");
      (shape ? tail : items[i].querySelector(".mi-nudge")!).textContent = fn && (code === "empty" || code === "noarg") ? L(`Isi dulu ${fn}`, `Fill in ${fn}`) : !s.trim() ? L("Belum diisi", "Still empty") : NUDGE[code] ?? NUDGE.finish;
      items[i].classList.remove("nudged");
      void items[i].offsetWidth; // restart the motion
      items[i].classList.add("nudged");
      if (shape) root.classList.add("nudged");
      nudgedAt[i] = s;
      active = i;
      fields[i].focus();
    },
    mark(bad) {
      items.forEach((x, i) => x.classList.toggle("bad", bad.includes(i)));
      for (const i of bad) nudgedAt[i] = fields[i].getValue("latex");
      turnTo(bad[0]);
      fields[bad[0]].select(); // typing replaces it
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
      desktop.removeEventListener("change", syncGrip);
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
