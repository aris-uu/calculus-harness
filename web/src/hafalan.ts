// Hafalan (Recall): untimed flashcard reveal and four-grade FSRS-7 workflow, persistent per card.
import "@material/web/button/filled-button.js";
import "@material/web/button/text-button.js";
import "@material/web/focus/md-focus-ring.js";
import "@material/web/iconbutton/icon-button.js";
import "@material/web/ripple/ripple.js";
import { html, nothing, render } from "lit";
import type { Graph } from "./data.ts";
import { formulas } from "./learn/formulas.ts";
import { L, lang, title } from "./i18n.ts";
import { icon } from "./icon.ts";
import type { Rating } from "./learn/fsrs.ts";
import {
  advanceQueue,
  changed as onDeckChanged,
  DAY,
  dueCount as countDue,
  dueNodes,
  formatInterval,
  knownMemoryNodes,
  nextDueTime,
  notifyHafalan,
  recallItems, type RecallItem,
  PREFIX,
  previewIntervals,
  readDeck,
  recordReview,
  type HafalanCard,
} from "./learn/hafalan.ts";
import { isMemory } from "./learn/modes.ts";
import type { Learner } from "./learn/types.ts";
import { learn } from "./learning.ts";
import { cookieShape, goBack, go } from "./parts.ts";
import { tex } from "./tex.ts";
import "./hafalan.css";

if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (!e.key || e.key.startsWith(PREFIX)) notifyHafalan();
  });
}

export function dueCount(g: Graph, l: Learner): number {
  return countDue(g, l);
}

const GRADES: readonly [Rating, () => string][] = [
  [1, () => L("Ulangi", "Again")],
  [2, () => L("Sulit", "Hard")],
  [3, () => L("Ingat", "Good")],
  [4, () => L("Mudah", "Easy")],
];

export async function hafalan(root: HTMLElement, g: Graph, id?: string): Promise<() => void> {
  const targetId = id?.trim() || undefined;
  const up = targetId ? `#/materi/${targetId}` : "#/";
  const leave = () => goBack(up);

  let alive = true;
  let turn = 0;
  let queue: RecallItem[] = [];
  let initialCount = 0;
  let passedCount = 0;
  let reviewedCount = 0;
  let current: RecallItem | null = null;
  let revealed = false;
  let lastSaved: HafalanCard | undefined;
  let learner: Learner = await learn.learner(g);
  type Phase = "loading" | "card" | "done" | "empty" | "none" | "missing";
  let phase: Phase = "loading";

  const draw = () => {
    if (!alive) return;
    if (phase === "missing") {
      render(html`<div class="hafalan">
        <header>
          <md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${leave}>${icon("close")}</md-icon-button>
          <b class="haf-title title-m">${L("Hafalan", "Recall")}</b>
        </header>
        <div class="haf-end">
          <h1 class="wide">${L("Kartu tidak ditemukan", "Card not found")}</h1>
        </div>
        <footer>
          <md-filled-button class="mid full" href="#/hafalan">${L("Buka hafalan", "Open recall")}</md-filled-button>
        </footer>
      </div>`, root);
      return;
    }

    if (phase === "none") {
      render(html`<div class="hafalan">
        <header>
          <md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${leave}>${icon("close")}</md-icon-button>
          <b class="haf-title title-m">${L("Hafalan", "Recall")}</b>
        </header>
        <div class="haf-end">
          <h1 class="wide">${L("Belum ada hafalan", "No recall cards yet")}</h1>
        </div>
        <footer>
          <md-filled-button class="mid full" href="#/keterampilan/fakta">${L("Pilih kartu", "Choose cards")}</md-filled-button>
        </footer>
      </div>`, root);
      return;
    }

    if (phase === "empty" || phase === "done") {
      const now = Date.now();
      const deck = readDeck();
      const nextAt = targetId
        ? lastSaved && lastSaved.due > now ? lastSaved.due : deck.cards[targetId]?.due
        : nextDueTime(g, learner, deck, now);
      const nextText = nextAt && nextAt > now ? `${L("Berikutnya", "Next")} · ${formatInterval((nextAt - now) / DAY, lang)}` : "";
      const heading = targetId && current
        ? title(current.node)
        : phase === "done"
          ? L("Selesai", "Done")
          : L("Tidak ada yang perlu diulang", "Nothing due");

      render(html`<div class="hafalan">
        <header>
          <md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${leave}>${icon("close")}</md-icon-button>
          <b class="haf-title title-m">${L("Hafalan", "Recall")}</b>
        </header>
        <div class="haf-end">
          <span class="shape">${cookieShape}${icon("check")}</span>
          <h1 class="wide">${heading}</h1>
          ${nextText ? html`<p class="haf-meta label-l">${nextText}</p>` : nothing}
        </div>
        <footer>
          ${targetId
            ? html`<md-filled-button class="mid full" @click=${() => void showNextCard(true)}>${L("Ulangi", "Repeat")}</md-filled-button>
              <md-text-button class="mid full" @click=${leave}>${L("Selesai", "Done")}</md-text-button>`
            : phase === "empty"
              ? html`<md-filled-button class="mid full" @click=${leave}>${L("Kembali", "Back")}</md-filled-button>
                <md-text-button class="mid full" @click=${() => void practiceAhead()}>${L("Latih semua", "Review anyway")}</md-text-button>`
              : learn.day()?.tasks.some(t => !t.done) && !learn.session()?.now
                ? html`<md-filled-button class="mid full" @click=${() => go({t:"today"})}>${L("Lanjut belajar","Continue learning")}</md-filled-button>`
                : html`<md-filled-button class="mid full" @click=${leave}>${L("Selesai", "Done")}</md-filled-button>`}
        </footer>
      </div>`, root);
      return;
    }

    if (phase === "loading" || !current) {
      render(html`<div class="hafalan">
        <header>
          <md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${leave}>${icon("close")}</md-icon-button>
          <b class="haf-title title-m">${targetId ? title(g.byId.get(targetId) ?? { title: L("Hafalan", "Recall"), en: "Recall" }) : L("Hafalan", "Recall")}</b>
        </header>
      </div>`, root);
      return;
    }

    const {node} = current, card = readDeck().cards[current.id];
    const [prompt, answer] = formulas[current.id];
    const now = Date.now();
    const previews = revealed ? previewIntervals(card, now) : null;
    const progress = initialCount > 0 ? Math.min(1, passedCount / initialCount) : 0;
    const longPrompt = prompt.length > 18;
    render(html`<div class="hafalan">
      <header>
        <md-icon-button aria-label=${L("Tutup", "Close")} title=${L("Tutup", "Close")} @click=${leave}>${icon("close")}</md-icon-button>
        ${targetId
          ? html`<b class="haf-title title-m">${title(node)}</b>`
          : html`<div class="lin" style="--lin:${progress}" role="progressbar" aria-valuemin="0" aria-valuemax=${initialCount} aria-valuenow=${passedCount}><i></i></div>
            <span class="haf-count label-l">${passedCount}/${initialCount}</span>`}
        <md-icon-button href="#/materi/${node.id}" aria-label=${L("Buka materi", "Open skill")} title=${L("Buka materi", "Open skill")}>${icon("book")}</md-icon-button>
      </header>

      <div class="haf-stage">
        <article class="haf-card">
          <div class="haf-q ${longPrompt ? "long" : ""}">
            ${tex(prompt)}
          </div>
          ${revealed ? html`<div class="haf-a" role="region" aria-live="polite" aria-label=${L("Jawaban", "Answer")}>
            <div class="haf-key">${tex(answer)}</div>
          </div>` : nothing}
        </article>
      </div>

      <footer>
        ${revealed
          ? html`<div class="haf-grades" role="group" aria-label=${L("Nilai ingatan", "Rate recall")}>
              ${GRADES.map(([gVal, labelFn]) => {
                const label = labelFn();
                const when = formatInterval(previews![gVal], lang);
                return html`<button type="button" class="haf-grade g${gVal}" aria-label=${`${label}, ${when}`} @click=${() => void grade(gVal)}>
                  <md-ripple></md-ripple>
                  <md-focus-ring inward></md-focus-ring>
                  <span class="title-s">${label}</span>
                  <span class="haf-int body-s">${when}</span>
                </button>`;
              })}
            </div>`
          : html`<md-filled-button class="mid full" @click=${reveal}>${L("Lihat jawaban", "Show answer")}</md-filled-button>`}
      </footer>
    </div>`, root);
  };

  const reveal = () => {
    if (phase !== "card" || revealed) return;
    revealed = true;
    draw();
  };

  const showNextCard = async (forceTarget = false) => {
    if (forceTarget && targetId) {
      const node = g.byId.get(targetId);
      if (!node || !isMemory(node)) { phase = "missing"; draw(); return; }
      queue = recallItems(node);
      initialCount = queue.length;
      passedCount = 0;
    }
    const nextNode = queue[0];
    if (!nextNode) {
      phase = reviewedCount > 0 ? "done" : "empty";
      draw();
      return;
    }
    revealed = false;
    current = nextNode;
    phase = "card";
    draw();
  };

  const grade = async (rating: Rating) => {
    if (phase !== "card" || !revealed || !current) return;
    lastSaved = recordReview(current.id, rating, Date.now());
    reviewedCount++;
    if (rating !== 1) passedCount++;
    queue = advanceQueue(queue, rating);
    if (!queue.length) {
      phase = "done";
      draw();
      return;
    }
    await showNextCard();
  };

  const practiceAhead = async () => {
    const known = knownMemoryNodes(g, learner);
    if (!known.length) { phase = "none"; draw(); return; }
    const deck = readDeck();
    queue = [...known].sort((a, b) => (deck.cards[a.id]?.due ?? 0) - (deck.cards[b.id]?.due ?? 0));
    initialCount = queue.length;
    passedCount = 0;
    reviewedCount = 0;
    await showNextCard();
  };

  const begin = async () => {
    const mine = ++turn;
    learner = await learn.learner(g);
    if (!alive || mine !== turn) return;

    if (targetId) {
      const node = g.byId.get(targetId);
      if (!node || !isMemory(node)) {
        phase = "missing";
        draw();
        return;
      }
      queue = recallItems(node);
      initialCount = queue.length;
      passedCount = 0;
      reviewedCount = 0;
      await showNextCard();
      return;
    }

    const known = knownMemoryNodes(g, learner);
    if (!known.length) {
      phase = "none";
      draw();
      return;
    }
    const due = dueNodes(g, learner, readDeck());
    if (!due.length) {
      phase = "empty";
      draw();
      return;
    }
    queue = due;
    initialCount = due.length;
    passedCount = 0;
    reviewedCount = 0;
    await showNextCard();
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.defaultPrevented) return;
    if (phase !== "card") return;
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (!revealed && (e.key === " " || e.key === "Enter")) {
      if (tag === "A" || tag === "BUTTON" || tag?.startsWith("MD-")) return;
      e.preventDefault();
      reveal();
      return;
    }
    if (revealed && ["1", "2", "3", "4"].includes(e.key)) {
      e.preventDefault();
      void grade(Number(e.key) as Rating);
    }
  };

  addEventListener("keydown", onKey);
  const stopLearn = learn.changed(async () => {
    if (!alive) return;
    learner = await learn.learner(g);
    if (phase === "none" || phase === "empty") void begin();
  });
  const stopDeck = onDeckChanged(() => {
    if (alive && (phase === "empty" || phase === "done")) draw();
  });

  if (alive) await begin();

  return () => {
    alive = false;
    turn++;
    removeEventListener("keydown", onKey);
    stopLearn();
    stopDeck();
  };
}
