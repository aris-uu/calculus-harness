import { MAX_BYTES, readRun, type Run } from "../results-format.ts";

type Session = Run["session"];
const FORBIDDEN = new Set(["__proto__", "constructor", "prototype"]);
// Older servers reject the extra field and the client retries a full run.
export function readUpload(x: any) {
  if (!x || typeof x !== "object" || Array.isArray(x) ||
    (Object.getPrototypeOf(x) !== Object.prototype && Object.getPrototypeOf(x) !== null) ||
    Object.keys(x).some(k => FORBIDDEN.has(k))) throw new Error("invalid");
  const { base, ...payload } = x;
  if (base !== undefined && (typeof base !== "string" || !/^[A-Za-z0-9+/]{43}=$/.test(base)))
    throw new Error("invalid run base");
  return { run: readRun(payload, !!base), base: base as string | undefined, claimed: payload.user };
}

export async function prefix(s: Session, events = s.events.length, quick = s.quick?.length ?? 0) {
  const bytes = new TextEncoder().encode(JSON.stringify([s.events.slice(0, events), (s.quick ?? []).slice(0, quick)]));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return btoa(String.fromCharCode(...new Uint8Array(digest)));
}

/** A stale or missing base requires a full retry, never a splice of two histories. */
export async function extend(run: Run, old: Session | undefined, base: string) {
  if (!old || old.seed !== run.session.seed || old.started !== run.session.started || await prefix(old) !== base) return;
  const s = run.session;
  if ((old.calc ?? undefined) !== (s.calc ?? undefined) || (old.done && !s.done) || (old.paced && !s.paced))
    throw new Error("invalid");
  if (old.events.length + s.events.length > 500 || (old.quick?.length ?? 0) + (s.quick?.length ?? 0) > 60)
    throw new Error("invalid");
  const session = { ...s, events: old.events.concat(s.events),
    ...((old.quick || s.quick) && { quick: [...(old.quick ?? []), ...(s.quick ?? [])] }) };
  if (new TextEncoder().encode(JSON.stringify(session)).length > MAX_BYTES) throw new Error("too large");
  return readRun({ name: run.name, session }).session;
}
