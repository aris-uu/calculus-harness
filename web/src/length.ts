// How long the first test takes, in words. Follows the engine's limits, so that what students are told stays true.
import { LENGTH } from "./engine.ts";
import { L } from "./i18n.ts";

const PER_QUESTION = 40; // seconds: the one full run recorded so far, 17 questions in 11.4 minutes. Correct it with real students.
/** Minutes for n questions, rounded up to five. */
export const minutesFor = (n: number) => Math.max(5, Math.ceil((n * PER_QUESTION) / 60 / 5) * 5);
const span = (a: number, b: number) => (a === b ? `${a}` : `${a}–${b}`);
export const questions = () => L(`${LENGTH.min}–${LENGTH.max} soal`, `${LENGTH.min}–${LENGTH.max} questions`);
export const minutes = () => { const t = span(minutesFor(LENGTH.min), minutesFor(LENGTH.max)); return L(`${t} menit`, `${t} minutes`); };
const PER_QUICK = 12; // seconds: a guess, the short questions after the test. Correct it with real students.
/** Minutes for n short questions. */
export const quickMinutes = (n: number) => Math.max(1, Math.ceil((n * PER_QUICK) / 60));
/** What can still come, after n answers. */
export const most = (n: number) => { const q = Math.max(1, LENGTH.max - n); return { questions: q, minutes: minutesFor(q) }; };
