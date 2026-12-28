import { MAX_BYTES, readRun, type Run } from "../results-format.ts";

type Session = Run["session"];
// Older servers reject the extra field and the client retries a full run.
export function readUpload(x: any) {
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
  const session = { ...s, events: old.events.concat(s.events),
    ...((old.quick || s.quick) && { quick: [...(old.quick ?? []), ...(s.quick ?? [])] }) };
  if (new TextEncoder().encode(JSON.stringify(session)).length > MAX_BYTES) throw new Error("too large");
  return readRun({ name: run.name, session }).session;
}
