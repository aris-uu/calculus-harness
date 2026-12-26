// Sends a copy of each run to where the app is served from: this PC (results-server.ts) or Cloudflare (worker.ts). The copy on the device stays the main one.
import type { Session } from "./store.ts";

/** user: the account it belongs to; the server refuses it when someone else is signed in by now. */
interface Item { name: string; session: Session; user?: string }
const post = (x: Item) => fetch("./api/results", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(x) });
const waiting = new Map<string, Item>();
let timer = 0, busy = false, off = false, wait = 15e3;
export function push(name: string, session: Session, user?: string, delay = 400) {
  if (off || !session.events.length) return;
  waiting.set(`${user ?? name}/${session.started}`, { name, session, user });
  clearTimeout(timer); timer = window.setTimeout(send, delay);
}
/** Sends one run now. True once the server has it. */
export const deliver = async (name: string, session: Session, user?: string) => (await post({ name, session, user })).status === 204;
async function send() {
  if (busy) return;
  busy = true;
  for (const [k, x] of [...waiting]) {
    try {
      const r = await post(x);
      if (r.status === 404 || r.status === 405) { off = true; waiting.clear(); break; } // hosted as a plain static site
      if (r.status === 429 || r.status >= 500) break; // busy or over the daily limit: try later
      wait = 15e3;
      if (waiting.get(k) === x) waiting.delete(k);
    } catch { break; } // offline: stays waiting for the next answer, reconnection or visit
  }
  busy = false;
  if (waiting.size) { clearTimeout(timer); timer = window.setTimeout(send, wait); wait = Math.min(wait * 2, 600e3); }
}
addEventListener("online", () => void send());
