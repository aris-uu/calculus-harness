import { dueCount } from "./hafalan.ts";
// A drill: one minute of short questions on one screen. The answer counts as soon as it is complete, a right one moves on at once (formulas too; Enter sends a wrong one),
// a wrong one is typed over and comes back soon. Route: latih/<skill or fact>, latih/campur for everything already known, mixed, or latih/campur/<area> for all of one area. The planner's warm-ups before a lesson stay in warm.ts.
import "@material/web/button/filled-button.js";
import "@material/web/button/filled-tonal-button.js";
import "@material/web/button/text-button.js";
import { html, nothing, render } from "lit";
import { key } from "./answers.ts";
import { attempt, draft0, response, uid } from "./coach.ts";
import { isAtomic, isInput, isTrick, loadGraph, loadQuestions, type ChoiceVariant, type InputVariant, type Question, type Variant } from "./data.ts";
import type { FilmView } from "./film/film.ts";
import { icon } from "./icon.ts";
import { L, title } from "./i18n.ts";
import { deck, facts, mixed, order, type Grade } from "./learn/drill.ts";
import { allowance } from "./learn/model.ts";
import { learn } from "./learning.ts";
import { check } from "./math.ts";
import type { MathInput } from "./mathinput.ts";
import { go, goBack, noLoad, row, swap } from "./parts.ts";
import { isMemory, isSpeed, trigLessons } from "./learn/modes.ts";
import { NEGATIVE_GROUP, NEGATIVE_MAP } from "./learn/negative.ts";
import { median } from "./learn/speed-stats.ts";
import { svg, tex, text } from "./tex.ts";
import { LESSON } from "./tricks.ts";
import { typed as asTyped } from "./typed.ts";
import "./drill.css";

const ROUND = 60000, FLASH = 140; // ms: a round, and how long a right answer is seen
/** One thing to answer. Facts have one card each, whichever way round it is asked; other skills have one per question. */
interface Card { id: string; skill: string; ways: { q: Question; v: number; item: Variant }[] }
interface Said { card: Card; q: Question; item: Variant; p: string; grade: Grade; ms?: number }

export async function show(root: HTMLElement, id: string) {
  const direction = id.match(/\/(root|power)$/)?.[1];
  if (direction) id = id.split("/")[0];
  const negId = NEGATIVE_GROUP[id] ? id : undefined;
  if (negId) id = NEGATIVE_GROUP[negId];
  const g = await loadGraph(), n = g.byId.get(id), mix = /^campur(\/|$)/.test(id), sub = mix ? id.split("/")[1] : undefined;
  const mixKind = sub === "trik" || sub === "fakta" ? sub : undefined, area = mix && !mixKind ? g.strands.find(s => s.id === sub) : undefined, scope = mixKind ?? area?.id;
  if (!mix && !n) { location.replace("#/keterampilan"); return; }
  if (!mix && n && !isSpeed(n)) { location.replace(`#/${isMemory(n) ? "hafalan" : "materi"}/${id}`); return; }
  const ids = mix ? [] : facts(g, id), group = ids.length ? n!.auto?.group ?? id : undefined;
  const side = direction && (group === "a_sqrt" || group === "a_ns_cubes") ? direction : undefined;
  const up = negId ? `#/keterampilan/peta/${negId}` : mixKind === "trik" ? "#/keterampilan/trik" : mixKind === "fakta" ? "#/keterampilan/fakta" : mix ? "#/keterampilan" : `#/materi/${group ?? id}`;
  const cards = new Map<string, Card>();
  const fetchCards = async (from: string[]) => {
    const all = await Promise.all(from.map(async k => ({ k, qs: (await loadQuestions(k)).filter(q => (side ? g.byId.get(k)!.auto!.q[side === "root" ? 1 : 0] === q.id : g.byId.get(k)!.auto!.q.includes(q.id)) && (q.kind === "input" || q.kind === "mc")) })));
    for (const { k, qs } of all) {
      const ways = qs.flatMap(q => q.v.flatMap((x, v) => { const item = asTyped(q, x); return item ? [{ q, v, item }] : []; }));
      if (group || mix) { if (ways.length) cards.set(k, { id: k, skill: k, ways }); }
      else for (const w of ways) { const c = `${w.q.id}/${w.v}`; cards.set(c, { id: c, skill: k, ways: [w] }); }
    }
  };
  if (!mix) try { await fetchCards(group ? ids : [id]); } catch (e) { console.warn(e); }
  if (!mix && !cards.size) { render(noLoad(() => location.reload()), root); return; }

  let alive = true, stop: () => void = () => {};
  const el = document.createElement("div"); el.className = "drill"; root.append(el);
  const leave = () => goBack(up);

  async function round(retry?: string[]) {
    stop();
    const l0 = await learn.learner(g);
    if (!alive) return;
    if (mix && !retry) {
      const chosen = mixed(g, l0, scope);
      cards.clear();
      try { await fetchCards(chosen); } catch (e) { console.warn(e); }
      if (!alive) return;
      if (chosen.length && !cards.size) { render(noLoad(() => location.reload()), el); return; }
      if (!cards.size) {
        render(html`<div class="ask"><p class="title-l">${mixKind === "trik" ? L("Belum ada trik yang dipelajari", "No tricks learned yet") : mixKind === "fakta" ? L("Belum ada fakta yang dipelajari", "No facts learned yet") : L("Belum ada yang bisa dicampur", "Nothing to mix yet")}</p><p class="body-l muted">${mixKind === "trik" ? L("Pelajari satu trik dulu, lalu latih semuanya di sini.", "Learn a trick first, then drill them all here.") : mixKind === "fakta" ? L("Pelajari satu fakta dulu, lalu latih semuanya di sini.", "Learn a fact first, then drill them all here.") : L("Latihan campuran hanya memakai materi yang sudah kamu bisa. Pelajari satu dulu.", "The mixed drill only uses skills you already know. Learn one first.")}</p></div>
          <footer><md-filled-button @click=${leave}>${L("Kembali", "Back")}</md-filled-button></footer>`, el);
        return;
      }
    }
    const names = retry ?? [...cards.keys()];
    const d = retry ? deck(names) : mix ? deck(names, undefined, k => isAtomic(g.byId.get(k)!) ? 1 : 2) : deck(group ? order(g, l0, names) : names.map(x => ({ x, r: Math.random() })).sort((a, b) => a.r - b.r).map(x => x.x), group && id !== group ? id : undefined);
    const ctx = `drill-${uid()}`, said: Said[] = [], turns = new Map<string, number>();
    let empty = false, misses = 0, spent = 0, end = () => {}; // time on the questions; reading a correction is free
    stop = () => end();

    const ask = async () => {
      if (!alive) return;
      const card = cards.get(d.next())!, t = turns.get(card.id) ?? (Math.random() * card.ways.length | 0), { q, v: at, item: v } = card.ways[t % card.ways.length];
      turns.set(card.id, t + 1);
      const whole = isInput(v) && v.a.length === 1 && /^-?\d+$/.test(v.a[0]) ? v.a[0] : null, words = isInput(v) ? null : (v as ChoiceVariant).o; // words: names to recognise, the first one is right
      const fields = whole === null && !words ? await import("./mathinput.ts") : null;
      if (!alive) return;
      // Count only active answering time, starting after the controls mount.
      let started: number | undefined, elapsed = 0, away = false, closed = false;
      const activeMs = () => Math.round(elapsed + (started === undefined ? 0 : performance.now() - started));
      const work = document.createElement("div"); work.className = "work";
      let phase: "work" | "right" | "wrong" = "work", x = "", input: MathInput | undefined, timer = 0, card0: Said | undefined, note = "";
      const left = () => Math.max(0, ROUND - spent - (phase === "work" ? activeMs() : 0));

      const settle = (ok: boolean, o: { typed?: string[]; pick?: unknown; passed?: string[]; tag?: string; skip?: boolean } = {}) => {
        const ms = activeMs(), think = away || !ms ? undefined : ms;
        const dr = { ...draft0(), ms, tries: o.skip ? 0 : 1, ...(think ? { think } : {}), more: { tag: o.tag, passed: o.passed } };
        const grade: Grade = !ok ? "wrong" : think !== undefined && think <= allowance(g, card.skill) ? "quick" : "slow";
        learn.record(attempt({ q: q.id, v: at, item: v, skills: [card.skill], mode: "warm", labelled: false, ctx }, dr, { out: ok ? "right" : o.skip ? "skip" : "wrong", typed: o.typed, pick: o.pick }));
        void learn.learner(g); // the allowance follows the pace
        d.answer(card.id, grade);
        // missed twice: that is something to learn again, not to speed up
        if (mix && !ok && said.filter(s => s.card === card && s.grade === "wrong").length) empty = !d.drop(card.id);
        spent += ms;
        said.push(card0 = { card, q, item: q.v[at], p: v.p, grade, ms: think });
        misses = ok ? 0 : misses + 1;
      };
      const expired = () => {
        if (closed) return true;
        if (phase !== "work" || left() > 0) return false;
        result(said);
        return true;
      };
      const right = (o: { typed?: string[]; pick?: unknown }) => { if (expired()) return; settle(true, o); phase = "right"; draw(); timer = window.setTimeout(on, FLASH); };
      const wrong = (o: { typed?: string[]; pick?: unknown; passed?: string[]; tag?: string; msg?: string; skip?: boolean }) => {
        if (expired()) return;
        settle(false, o);
        // twice in a row: show how it goes, before more of the same
        if (!group && !mix && misses > 1 && how(card0!)) { misses = 0; end(); return void replay(card0!, { note: o.msg, on: () => { stop = () => end(); on(); } }); }
        phase = "wrong"; x = ""; note = o.msg ?? ""; input?.setDisabled(true); draw();
        if (whole === null) (document.activeElement as HTMLElement | null)?.blur?.(); // Enter goes on now
      };
      const on = () => { if (!alive) return; end(); if (empty || spent >= ROUND) result(said); else void ask(); };

      /** Whole numbers: complete as soon as they have as many characters as the answer. Enter sends a shorter one. */
      const press = (k: string) => {
        if (whole === null || phase === "right") return;
        if (k === "back") x = x.slice(0, -1);
        else if (k === "-") x = x.startsWith("-") ? x.slice(1) : `-${x}`;
        else if (x.length < 8) x += k;
        if (phase === "wrong") { if (x === whole) return on(); if (x.length >= whole.length && k !== "-") x = ""; return draw(); }
        if (x === whole) return right({ typed: [x] });
        if (k !== "back" && k !== "-" && x.length >= whole.length + (x.startsWith("-") && !whole.startsWith("-") ? 1 : 0) - (!x.startsWith("-") && whole.startsWith("-") ? 1 : 0)) return send();
        draw();
      };
      const send = () => { if (!x || x === "-") return; const typed = [x], b = response(v as InputVariant, typed); wrong({ typed, tag: b?.tag, msg: b?.msg, passed: b?.passed }); };
      const submit = () => {
        if (phase !== "work") return;
        if (input) {
          const typed = input.values(), r = check(v as InputVariant, typed);
          if (r.kind === "nudge") return input.nudge(r.field, r.code);
          const b = response(v as InputVariant, typed);
          return r.kind === "right" ? right({ typed }) : wrong({ typed, tag: b?.tag ?? r.tag, msg: b?.msg ?? r.msg ?? fields!.formFeedback(r.reason), passed: r.passed ?? b?.passed });
        }
      };
      // names keep their places, so that only the question has to be read; formulas differ each time and are shuffled
      const names = !words ? [] : words.some(k => k.includes("$")) ? words.map(k => ({ k, r: Math.random() })).sort((a, b) => a.r - b.r).map(a => a.k) : [...words].sort();
      const choose = (name?: string) => {
        if (phase !== "work" || !name) return;
        const pick = words!.indexOf(name), c = v as ChoiceVariant;
        pick === 0 ? right({ pick }) : wrong({ pick, tag: c.t?.[pick] || undefined, msg: c.m?.[pick] });
      };
      const skip = () => { if (phase === "work") wrong({ skip: true }); };

      const draw = () => {
        if (!alive) return;
        const s = Math.ceil(left() / 1000);
        render(html`<header><md-icon-button aria-label=${L("Berhenti", "Stop")} title=${L("Berhenti", "Stop")} @click=${() => { end(); said.length ? result(said) : leave(); }}>${icon("close")}</md-icon-button>
            <div class="clock" role="timer" aria-label=${L(`${s} detik lagi`, `${s} seconds left`)}><i style="scale:${left() / ROUND} 1"></i></div><b class="title-m">${s}</b></header>
          <div class="ask ${phase}"><div class=${v.p.replace(/\$[^$]*\$/g, "00").length > 60 ? "p long" : "p"}>${text(v.p)}${v.f ? svg(v.f) : nothing}</div>
            ${whole !== null ? html`<output class="x" aria-live="off">${isInput(v) && v.l?.[0] ? html`<span class="l">${text(v.l[0])}</span>` : nothing}<span>${x.replace("-", "−") || html`&nbsp;`}</span></output>`
              : words ? html`<div class="names">${names.map((k, i) => html`<button type="button" class="title-m ${phase !== "work" && k === words[0] ? "ok" : ""}" ?disabled=${phase !== "work"} @click=${() => choose(k)}><kbd aria-hidden="true">${i + 1}</kbd><span>${text(k)}</span></button>`)}</div>` : work}
            <div class="fix" role="status">${phase === "wrong" ? html`<b class="headline-m">${key(v)}</b>${note ? html`<span class="body-m">${text(note)}</span>` : nothing}
              <span class="body-m muted">${whole !== null ? L("Ketik jawabannya untuk lanjut", "Type the answer to go on") : L("Enter untuk lanjut", "Enter to go on")}</span>` : nothing}</div></div>
          ${whole !== null ? html`<div class="pad">${["1", "2", "3", "4", "5", "6", "7", "8", "9", "-", "0", "back"].map(k => html`<button type="button" class="title-l" aria-label=${k === "back" ? L("Hapus", "Delete") : k === "-" ? L("Minus", "Minus") : k} @pointerdown=${(e: Event) => { e.preventDefault(); press(k); }} @click=${(e: MouseEvent) => { if (!e.detail) press(k); }}>${k === "back" ? icon("backspace") : k === "-" ? "−" : k}</button>`)}</div>` : nothing}
          <footer>${phase === "work" ? html`<md-text-button @click=${skip}>${L("Belum tahu", "I don't know")}</md-text-button>` : phase === "wrong" && whole === null ? html`<md-filled-button @click=${on}>${L("Lanjut", "Continue")}</md-filled-button>` : nothing}</footer>`, el);
      };
      const keys = (e: KeyboardEvent) => {
        if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
        if (whole !== null) {
          if (/^\d$/.test(e.key) && !e.repeat) { e.preventDefault(); press(e.key); }
          else if (e.key === "-" && !e.repeat) { e.preventDefault(); press("-"); }
          else if (e.key === "Backspace") { e.preventDefault(); press("back"); }
          else if (e.key === "Enter" && !e.repeat && phase === "work" && !(e.target as HTMLElement).closest?.("md-text-button, md-icon-button")) { e.preventDefault(); send(); }
        } else if (e.key === "Enter" && !e.repeat && phase === "wrong") { e.preventDefault(); on(); }
        else if (words && /^[1-9]$/.test(e.key) && !e.repeat) { e.preventDefault(); choose(names[+e.key - 1]); }
      };
      const interrupt = () => {
        if (started !== undefined) elapsed += performance.now() - started;
        started = undefined;
        away = true;
      };
      const resume = () => { if (!document.hidden && document.hasFocus()) started ??= performance.now(); };
      const visibility = () => document.hidden ? interrupt() : resume();
      const tick = window.setInterval(() => {
        if (started !== undefined && phase === "work" && !expired()) draw();
      }, 200);
      addEventListener("keydown", keys);
      addEventListener("blur", interrupt);
      addEventListener("focus", resume);
      document.addEventListener("visibilitychange", visibility);
      end = () => {
        closed = true;
        end = () => {};
        clearTimeout(timer);
        clearInterval(tick);
        removeEventListener("keydown", keys);
        removeEventListener("blur", interrupt);
        removeEventListener("focus", resume);
        document.removeEventListener("visibilitychange", visibility);
        input?.destroy();
      };
      draw();
      if (fields) { input = fields.mountMathInput(work, v as InputVariant, { instant: true, onSubmit: submit, onChange: () => {
        if (phase !== "work") return;
        const typed = input!.values(); // right as it stands: on to the next one. Anything else may be half an answer
        if (check(v as InputVariant, typed).kind === "right") right({ typed });
      } }); input.focus(0); }
      else (document.activeElement as HTMLElement | null)?.blur?.();
      resume();
    };
    await ask();
  }

  const how = (x: Said) => !!x.item.st?.length;
  /** How a missed question goes: its animation, or its steps when it has none. back: opened from the result, not in the middle of the round. */
  async function replay(x: Said, o: { note?: string; back?: true; on: () => void }) {
    stop();
    const stage = document.createElement("div"), since = performance.now(); let gone = false, film: FilmView | undefined;
    const on = () => { if (gone || !alive) return; stop(); o.on(); };
    const keys = (e: KeyboardEvent) => { // someone still typing doesn't skip it
      if (e.key !== "Enter" || e.repeat || performance.now() - since < 500 || (e.target as HTMLElement).closest?.("md-text-button, md-filled-button, md-filled-tonal-button, md-filled-tonal-icon-button, md-icon-button")) return;
      e.preventDefault(); on();
    };
    addEventListener("keydown", keys);
    stop = () => { stop = () => {}; gone = true; removeEventListener("keydown", keys); film?.destroy(); };
    const s = await import("./film/tricks.ts").then(m => m.film(x.q.id, x.item)).catch(() => undefined);
    if (gone || !alive) return;
    render(html`<header><md-icon-button aria-label=${o.back ? L("Kembali", "Back") : L("Berhenti", "Stop")} title=${o.back ? L("Kembali", "Back") : L("Berhenti", "Stop")} @click=${o.back ? on : () => { stop(); leave(); }}>${icon(o.back ? "back" : "close")}</md-icon-button><b class="title-m">${o.back ? title(n!) : L("Waktunya berhenti dulu", "The clock is paused")}</b></header>
      <div class="again"><div class="p">${text(x.p)}${x.item.f ? svg(x.item.f) : nothing}</div>${o.note ? html`<p class="body-l">${text(o.note)}</p>` : nothing}
        ${s ? stage : html`<ol>${x.item.st!.map(t => html`<li><span class="title-s muted">${text(t.d)}</span><div class="line">${tex(`\\displaystyle ${t.x}`)}</div></li>`)}</ol>`}</div>
      <footer class="end"><md-filled-button @click=${on}>${o.back ? L("Kembali", "Back") : L("Lanjut", "Keep going")}</md-filled-button>${n!.les ? html`<md-text-button @click=${() => go({ t: "skill", id, again: 1 })}>${isTrick(n!) ? L(`Pelajari trik ini · ${LESSON} menit`, `Learn this trick · ${LESSON} min`) : L("Pelajari ini", "Learn this")}</md-text-button>` : nothing}</footer>`, el);
    if (s) { const v = await import("./film/film.ts").then(m => gone ? undefined : m.mountFilm(stage, s)); if (gone) v?.destroy(); else film = v; }
  }

  function result(said: Said[]) {
    stop();
    const correct = said.filter(s => s.grade !== "wrong");
    const speed = median(correct.flatMap(s => s.ms === undefined ? [] : [s.ms]));
    const accuracy = said.length ? `${Math.round(100 * correct.length / said.length)}%` : "—";
    const weak = new Map<string, Said>();
    for (const s of said) {
      if (s.grade === "wrong" || (s.grade === "slow" && s.ms !== undefined && !weak.has(s.card.id))) weak.set(s.card.id, s);
    }
    const one = !group && !mix;
    const again = () => void round();
    const retry = () => void round([...weak.keys()]);
    const negHead: Record<string, string> = { "neg/add": L("Tambah negatif", "Add negatives"), "neg/sub": L("Kurang negatif", "Subtract negatives"), "neg/mul": L("Kali negatif", "Multiply negatives"), "neg/div": L("Bagi negatif", "Divide negatives") };
    const heading = negId ? negHead[negId] : mixKind === "trik" ? L("Latihan trik", "Trick drill") : mixKind === "fakta" ? L("Latihan fakta", "Fact drill")
      : side ? group === "a_sqrt" ? (side === "root" ? L("Akar kuadrat","Square roots") : L("Kuadrat","Squares"))
        : (side === "root" ? L("Akar pangkat tiga","Cube roots") : L("Kubik","Cubes"))
      : mix ? area ? title(area) : L("Latihan campuran", "Mixed drill") : title(n!);
    const daily = sub === "hari";
    const next = async () => {
      if (dueCount(g, await learn.learner(g))) swap("#/hafalan");
      else if (learn.session()?.now && !learn.session()?.ended) swap("#/latihan");
      else if (learn.day()?.tasks.some(t => !t.done)) await go({t:"today"});
      else swap("#/");
    };
    const draw = () => render(html`<header><md-icon-button aria-label=${L("Tutup", "Close")} @click=${leave}>${icon("close")}</md-icon-button><b class="title-m">${heading}</b></header>
      <div class="sum">
        <h1 class="headline-m">${L(`${correct.length} dari ${said.length} benar`, `${correct.length} of ${said.length} correct`)}</h1>
        <dl class="metrics">
          <div><dt class="label-l">${L("Waktu median", "Median time")}</dt><dd>${speed === undefined ? "—" : `${speed} ms`}</dd></div>
          <div><dt class="label-l">${L("Akurasi", "Accuracy")}</dt><dd>${accuracy}</dd></div>
        </dl>
        <a class="map-link label-l" href=${group ? `#/keterampilan/peta/${negId ?? NEGATIVE_MAP[group] ?? (trigLessons.has(group) ? "d_special" : group)}${side ? "/" + side : ""}` : "#/keterampilan/peta"}>${L("Peta kecepatan", "Speed map")}</a>
        ${weak.size ? html`<section><h2 class="title-m">${L("Salah atau lambat", "Incorrect or slow")}</h2>
          <ul class="group">${[...weak.values()].map(s => row({
            head: one || side ? text(s.p) : title(g.byId.get(s.card.skill)!),
            end: html`<span class="muted">${s.grade === "wrong" ? L("Salah", "Incorrect") : `${s.ms} ms`}</span>${one && how(s) ? icon("restart") : nothing}`,
            ...(one && how(s) ? { click: () => void replay(s, { back: true, on: () => result(said) }) } : {}),
          }))}</ul></section>` : nothing}
      </div>
      <footer class="end">
        ${daily ? html`<md-filled-button @click=${next}>${L("Lanjut", "Continue")}</md-filled-button>
          ${weak.size ? html`<md-text-button @click=${retry}>${L("Ulangi","Retry")}</md-text-button>` : nothing}`
          : weak.size ? html`<md-filled-button @click=${retry}>${L(`Ulangi ${weak.size} soal · 60 dtk`, `Retry ${weak.size} ${weak.size === 1 ? "card" : "cards"} · 60 s`)}</md-filled-button>
          <div><md-text-button @click=${again}>${L("Putaran baru", "New round")}</md-text-button><md-text-button @click=${leave}>${L("Selesai", "Done")}</md-text-button></div>`
          : html`<md-filled-button @click=${again}>${L("Lagi · 60 dtk", "Again · 60 s")}</md-filled-button><md-text-button @click=${leave}>${L("Selesai", "Done")}</md-text-button>`}
      </footer>`, el);
    const since = performance.now(), keys = (e: KeyboardEvent) => { // someone still typing doesn't skip the result
      if (e.key !== "Enter" || e.repeat || performance.now() - since < 500 || (e.target as HTMLElement).closest?.("button, a, md-text-button, md-filled-button, md-filled-tonal-button, md-icon-button")) return;
      e.preventDefault(); daily ? void next() : weak.size ? retry() : again();
    };
    const links = (e: MouseEvent) => { // a link from the result takes its place: "back" must not land on a round that is over
      const to = e.composedPath().find((x): x is HTMLAnchorElement => x instanceof HTMLAnchorElement)?.hash;
      if (!to || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault(); swap(to);
    };
    addEventListener("keydown", keys); el.addEventListener("click", links);
    stop = () => { stop = () => {}; removeEventListener("keydown", keys); el.removeEventListener("click", links); };
    draw();
  }
  await round();
  return () => { alive = false; stop(); };
}
