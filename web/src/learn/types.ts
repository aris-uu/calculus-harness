// What is recorded about a student's practice, and what the planner hands to the player. docs/ARCHITECTURE.md explains the rules.
import type { Variant } from "../data.ts";

/** guided: a worked example with blanks to fill in; never counts as a success. practice: normal, help allowed. detour: short repair inside another problem. review: due again. check: no help, no ticks per line; test: "I can do this already".
 *  fix: repairing a lost quiz question. mock: whole paper, marked at the end. shared: a single problem from a link. warm: a short question of a basic skill, for speed. */
export type Mode = "guided" | "practice" | "detour" | "review" | "check" | "test" | "fix" | "mock" | "shared" | "warm";
/** Highest help used: 0 none, 1 where, 2 question, 3 rule, 4 worked example like this, 5 next line, 6 the answer key. From 3 on it is not an independent success. */
export type Help = 0 | 1 | 2 | 3 | 4 | 5 | 6;
/** What someone said when they tapped "I'm stuck". */
export type Stuck = "start" | "question" | "algebra" | "rule";
export interface Line { l: string; x: string } // left side (label, may be "") and right side, LaTeX

/** One finished question. Append-only: progress is always worked out again from these. */
export interface Attempt {
  id: string; t: number;             // unique; time it was finished
  q: string; v: number; item: Variant; // the question as asked, so that a later content build cannot change what was answered
  skills: string[];                  // the skill it belongs to, or all skills of an exam problem
  out: "right" | "wrong" | "skip";   // skip: gave up, or opened the key before answering
  first: "right" | "wrong" | "skip"; // the first full answer, before any correction
  help: Help; tries: number; ms: number; mode: Mode;
  labelled: boolean;                 // the student could see which skill this is about
  typed?: string[]; lines?: Line[]; pick?: unknown; // the last answer, and the working
  tag?: string;                      // skill revealed by a recognised mistake
  passed?: string[];
  failed?: string[];                 // skills of the steps that went wrong
  unknown?: string;                  // a wrong answer nobody has written a response for
  stuck?: Stuck; flagged?: string;   // "this feedback is wrong"
  ctx?: string;                      // session or paper
  think?: number;                    // ms: the longest pause before or while answering. Only where the answer is all there was to write
  pace?: [skill: string, ms: number][]; // the same for steps that were right the first time
}

export type SkillState = "new" | "learning" | "can" | "held" | "refresh"; // held: also passed a delayed check. refresh: could do it, due again
/** Where a skill stands, from everything there is: practice where there is any, else the first test. placed: the test is sure they can; missing: it points to a gap; unsure: neither; new: nothing known. */
export type Status = SkillState | "placed" | "unsure" | "missing";
/** The same in one word: can they do it? */
export type Verdict = "yes" | "unsure" | "no";
export type Goal =
  | { t: "today" }                                       // the tasks of the day, in order
  | { t: "task"; id: string }                            // one task of the day
  | { t: "topic"; id: string } | { t: "skill"; id: string; again?: 1 } // again: with its lesson, although it is known
  | { t: "review" }
  | { t: "paper"; id: string }                           // prepare for a paper: its topics
  | { t: "cram"; id: string; minutes: number }           // paper or topic ids joined by ","; the time there is
  | { t: "fix"; paper: string; lost: string[] }          // exam problem ids
  | { t: "test"; id: string }                            // test out of a skill
  | { t: "warm"; id: string }                            // a warm-up for one skill or a group of facts
  | { t: "mock"; id: string };                           // a whole paper, marked at the end
/** Why the student gets this now; shown as a short label. */
export type Why = { t: "blocked"; skill: string; by: string } | { t: "due" } | { t: "next"; topic?: string } | { t: "goal" } | { t: "foundation" } | { t: "mix" } | { t: "gap" } | { t: "again" } | { t: "warm"; by: string };
/** Prerequisites for which the player can supply the corresponding step. */
export type Activity = { supplied?: string[] } & (
  | { t: "learn"; skill: string; why?: Why }             // explanation, then the worked example step by step
  | { t: "guided"; q: string; v: number; skill: string; blanks: number[]; drop?: number[]; why?: Why } // the same kind of problem with some steps (numbers) left for the student, and those in drop left out
  | { t: "problem"; q: string; v: number; skills: string[]; mode: Mode; labelled: boolean; why?: Why }
  | { t: "warmed"; skills: string[]; why?: Why }         // how the warm-up went
);
/** One thing to do today. lesson: a new skill, all stages. repair: a gap below it. review: due skills together. mix: small unlabelled quiz over recent skills. fix: quiz correction. warm: short questions of basic skills the lesson uses. */
export interface Task { id: string; kind: "lesson" | "repair" | "review" | "mix" | "fix" | "warm"; skills: string[]; topic?: string; minutes: number; done: boolean; why?: Why }
/** The plan of a day: made once, on the first visit of that day, and kept; finished tasks stay in it. */
export interface Day { date: string; tasks: Task[]; minutes: number;
  /** What it was made from; until a task is done, a new target, first test or older answers from another device make it anew. */
  from?: string }
export interface Session {
  id: string; goal: Goal; minutes: number; started: number; ms: number; // ms: active time so far
  done: { a: Activity; attempt?: string }[];
  now: Activity | null;
  /** Problems left open for a detour, innermost last, each with its unfinished work. At most two. */
  open: { a: Activity; draft: Draft; skill: string; left: Activity[]; n?: number }[]; // n: problems done in it
  /** The planner's place: the tasks still to do, the first one running since done[taskStart] and taskMs, and how far that one is. */
  queue?: Task[]; taskStart?: number; taskMs?: number; run?: Run;
  draft?: Draft; ended?: boolean;
  /** How far along, 0 to 1, and the minutes still ahead that it was worked out from. */
  bar?: number; left?: number;
  /** A whole paper, run by the player: all its problems, each with its unfinished work. */
  /** Mocks left unfinished when something else was started, one per paper at most. */
  paused?: Session[];
  mock?: { items: { q: string; v: number; skills: string[]; pts: number }[]; drafts: (Draft | null)[]; hide?: boolean };
}
/** One task under way. wins: versions solved alone; misses: in a row; guided of need: fill-in problems; known: could do it before; test: no help, to skip the lesson. stage, repair: the steps of a quiz correction, and the skill that failed. */
export interface Run { wins: string[]; fast: number; misses: number; count: number; guided: number; need: number; learnt?: boolean; known?: boolean; test?: boolean; stage?: "retry" | "step" | "repair" | "fresh" | "end"; repair?: string }
/** Unfinished work on a problem: everything needed to come back to the same line. part: an answer without typing that is not complete yet, so not to be checked. */
export interface Draft { lines: Line[]; at: number; value?: unknown; part?: unknown; help: Help; steps: number; tries: number; ms: number; first?: "right" | "wrong"; failed?: string[]; think?: number; pace?: [string, number][];
  /** The player's own notes: what it has said and shown on this question so far. */
  more?: { card?: Card; reached?: number; hintAt?: number; stuck?: Stuck; flagged?: string; tag?: string; passed?: string[]; unknown?: string; missed?: Record<string, number>; declined?: string[]; key?: boolean; marked?: number; typed?: string[];
    /** Hint levels shown for the step in hintAt. */ shown?: number[];
    /** The steps are open: which one each line stands for, the answer (-1) last. */ rows?: number[] } }
/** What is shown under the student's work. step: number of a solution step. */
export type Card =
  | { t: "say"; text: string; known?: boolean }          // response to a wrong answer; known: written for exactly this mistake
  | { t: "ask"; step: number }                           // asks for this one line
  | { t: "ok"; step: number }                            // that line was right; what comes next
  | { t: "hint"; level: Help; step: number; other?: boolean }
  | { t: "alike" }                                       // a similar question and its answer: "I don't get the question"
  | { t: "stop"; skill: string; step: number; said?: string } // offers a detour
  | { t: "back"; skill: string };                        // just returned from one

/** Settings that follow the account. */
export interface Profile {
  /** The paper or exam being worked towards. date: YYYY-MM-DD. topics: for one that is not in the app. */
  target?: { paper?: string; title?: string; topics: string[]; date?: string };
  week?: number;      // sessions wanted per week
  minutes?: number;   // wanted per day of practice
  seen?: boolean;     // has been through the first choice
  hide?: string[];    // topics the student has put aside
  share?: Record<string, boolean>; // class id: may the lecturer see me by name
}
/** How quick a basic skill goes. no: can't do it yet. can: right, but not yet quick on two days. fluent: right and quick on two days, or in the first test. */
export interface Fluency {
  state: "no" | "can" | "fluent";
  /** Days with right answers, oldest first: t is in that day, ms the usual thinking time. quick: right and quick that day. */
  days: { t: number; ms: number; quick: boolean }[];
  /** Slow the last time, or while solving something bigger. */
  slow: boolean;
}
/** The one source for what a student can do. Screens, plan and class summary read it from here and never work it out from the first test or the attempts themselves. */
export interface Learner {
  /** What to show for a skill. */
  status(skill: string): Status;
  /** Can do it, by practice or by the first test: what every "7 of 12" counts. */
  known(skill: string): boolean;
  /** undefined: nothing known about it. */
  verdict(skill: string): Verdict | undefined;
  /** Mastery by practice alone, for the plan and for reviews. */
  state(skill: string): SkillState;
  /** Chance that the skill is mastered, 0 to 1. */
  p(skill: string): number;
  recall(skill: string): number;
  /** Independent successes so far and needed. */
  mastery(skill: string): { wins: number; need: number };
  /** Skills due for review, most urgent first. */
  due(): string[];
  /** Mastery by practice of a topic's skills. */
  topic(id: string): { can: number; total: number; state: SkillState };
  /** Whether a topic can be started: is what comes before it there? "can": all of its own skills are known already. undefined: nothing known. */
  gate(topic: string): Verdict | "can" | undefined;
  /** Where to start: the skills most likely missing whose prerequisites are there, best first; if there are none, the least sure ones. */
  start(): string[];
  /** The lowest missing skills under a topic or skill, best to start with first. */
  gaps(id: string): string[];
  /** Newly mastered in the last 7 days. */
  fixed(): string[];
  /** Problems once lost that the student has since shown they can do: for "then and now". */
  thenAndNow(): Attempt[]; // not "then": a function of that name would make `await learner(g)` hang
  attempts(skill?: string): Attempt[];
  /** undefined for concepts. */
  fluency(skill: string): Fluency | undefined;
  sessionsThisWeek(): number;
}
