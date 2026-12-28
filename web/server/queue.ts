import type { Attempt } from "../src/learn/types.ts";

// The durable queue is the log itself. Only acknowledge a batch after the
// response arrives and the caller has checked the account again.
export async function drain(rows: Attempt[], post: (batch: Attempt[]) => Promise<void>, ack: (ids: string[]) => void) {
  const encoder = new TextEncoder();
  let rejected = false;
  async function send(batch: Attempt[]): Promise<void> {
    try { await post(batch); }
    catch (e) {
      if (!(e instanceof Error) || !["400", "409"].includes(e.message)) throw e;
      // A batch can straddle the cap. Save the prefix that still fits.
      if (e.message === "409" && batch.length === 1) throw e;
      // An invalid legacy attempt must not block every subsequent answer.
      if (batch.length === 1) { rejected = true; return; }
      const middle = Math.floor(batch.length / 2);
      await send(batch.slice(0,middle));
      await send(batch.slice(middle));
      return;
    }
    ack(batch.map(a => a.id));
  }
  for (let i = 0; i < rows.length;) {
    let bytes = 0;
    const batch: Attempt[] = [];
    while (i < rows.length && batch.length < 40) {
      bytes += encoder.encode(JSON.stringify(rows[i])).length + 1;
      if (batch.length && bytes > 126000) break;
      batch.push(rows[i++]);
    }
    await send(batch);
  }
  return !rejected;
}
