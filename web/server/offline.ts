import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Plugin } from "vite";

const hash = (data: Buffer | string) => "sha256-" + createHash("sha256").update(data).digest("base64");
function files(dir: string) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(f => f.isFile()).map(f => join(f.parentPath, f.name).slice(dir.length + 1).replaceAll("\\", "/"));
}
const bank = /^(?:en\/)?(?:graph|[ql]\/[\w.-]+)\.json$/;

/** Pin content even for the first, uncontrolled page and for a tab that
 * outlives a deployment. A new question file must never enter an old lesson. */
export function offline(): Plugin {
  let output = "", root = "", integrity: Record<string,string> = {};
  return {
    name: "offline",
    apply: "build",
    enforce: "pre",
    configResolved(c) {
      root = c.publicDir;
      output = join(c.root, c.build.outDir);
      integrity = Object.fromEntries(files(c.publicDir).filter(f => bank.test(f)).map(f => [f, hash(readFileSync(join(c.publicDir, f)))]));
    },
    transform(source, id) {
      if (!id.endsWith("/src/data.ts")) return;
      if (!source.includes("fetch(path)")) throw new Error("Update the offline content loader in server/offline.ts");
      // the editor's list of texts is pinned too, but not kept on students' devices like the rest
      const texts = hash(readFileSync(join(root, "texts.json")));
      return "const hashes=" + JSON.stringify({ ...integrity, "texts.json": texts }) + ";\n" +
        source.replace("fetch(path)", 'fetch(path, { integrity: hashes[path] ?? hashes["graph.json"], cache: "no-cache" })');
    },
    transformIndexHtml() {
      return [
        { tag: "link", attrs: { rel: "manifest", href: "./manifest.webmanifest" }, injectTo: "head" },
        { tag: "link", attrs: { rel: "icon", href: "./mark.svg" }, injectTo: "head" },
        { tag: "link", attrs: { rel: "apple-touch-icon", href: "./icon-192.png" }, injectTo: "head" },
        { tag: "meta", attrs: { name: "theme-color", content: "#22533f" }, injectTo: "head" },
      ];
    },
    closeBundle() {
      const shell = Object.fromEntries(files(output).filter(f => f === "index.html" || f === "graph.json" ||
        /^(assets\/|fonts\/|icon-|mark\.svg|manifest\.webmanifest)/.test(f))
        .map(f => [f, hash(readFileSync(join(output, f)))]));
      const body = readFileSync("server/sw.js", "utf8");
      const assets = JSON.stringify({ shell, content: integrity });
      const version = hash(body + assets);
      writeFileSync(join(output, "sw.js"), `const version=${JSON.stringify(version)}, {shell,content}=${assets};\n` + body);
    },
  };
}
