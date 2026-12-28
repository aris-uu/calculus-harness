// Vite: `import texts from "virtual:strings"` gives every fixed interface text in src/, for the editor on the admin page.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

const CALL = /\bL\(\s*("(?:[^"\\]|\\.)*")\s*,\s*("(?:[^"\\]|\\.)*")/g;
/** [Indonesian, English, files], in the order of the files. Texts with values put in (`${n} soal`) are left out: they are written in code. */
export function strings(dir: string): [string, string, string[]][] {
  const found = new Map<string, [string, string, string[]]>();
  for (const f of (readdirSync(dir, { recursive: true }) as string[]).map((f) => f.replaceAll("\\", "/")).filter((f) => f.endsWith(".ts") && !/^(admin|editor)\./.test(f)).sort())
    for (const [, a, b] of readFileSync(join(dir, f), "utf8").matchAll(CALL)) {
      const id = JSON.parse(a), old = found.get(id), name = f.replace(/\.ts$/, "");
      if (!old) found.set(id, [id, JSON.parse(b), [name]]); else if (!old[2].includes(name)) old[2].push(name);
    }
  return [...found.values()];
}
export const texts = (): Plugin => {
  let dir = "";
  return {
    name: "strings",
    configResolved(c) { dir = join(c.root, "src"); },
    resolveId: (id) => (id === "virtual:strings" ? "\0strings" : undefined),
    load: (id) => (id === "\0strings" ? `export default ${JSON.stringify(strings(dir))}` : undefined),
  };
};
