// Dev only. FAKE=1 npx vite: stand-ins for the modules other people write, plus a few invented questions of every kind.
// FAKE=content: only the questions, with the real modules. Never part of a build (apply: "serve").
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";
const root = resolve(import.meta.dirname, "../.."), mode = process.env.FAKE;
const MODULES = ["lines", "worksheet", "kinds/index", "plot", "learn/log", "learn/plan", "learn/model"];
export function fake(): Plugin | null {
  if (!mode) return null;
  return {
    name: "fake", apply: "serve", enforce: "pre",
    async resolveId(id, from, o) {
      if (mode === "content" || !from || !id.startsWith(".")) return null;
      const r = await this.resolve(id, from, { ...o, skipSelf: true }), p = r?.id.replaceAll("\\", "/").split("?")[0], base = root.replaceAll("\\", "/");
      const m = MODULES.find((x) => p === `${base}/src/${x}.ts`);
      return m && !from.replaceAll("\\", "/").includes("/dev/fake/real") ? `${base}/dev/fake/${m.replace("/", "-")}.ts` : null;
    },
    configureServer(s) {
      s.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? "").split("?")[0], m = path.match(/^\/(q|l)\/(\w+)\.json$/);
        if (path !== "/graph.json" && !m) return next();
        const c = await s.ssrLoadModule("/dev/fake/content.ts");
        const body = m ? c[m[1]][m[2]] : c.graph(JSON.parse(readFileSync(resolve(root, "public/graph.json"), "utf8")));
        if (!body) return next();
        res.setHeader("content-type", "application/json"); res.end(JSON.stringify(body));
      });
    },
  };
}
