import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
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
  let output = "", root = "";
  const integrity: Record<string,string> = {}, paths: Record<string,string> = {};
  const packs = new Map<string,string>();
  return {
    name: "offline",
    apply: "build",
    enforce: "pre",
    configResolved(c) {
      root = c.publicDir;
      output = join(c.root, c.build.outDir);
      const read = (f: string) => readFileSync(join(c.publicDir, f), "utf8");
      const graph = read("graph.json");
      integrity["graph.json"] = hash(graph);
      integrity["texts.json"] = hash(readFileSync(join(root, "texts.json")));
      const topics = new Map<string,string>(JSON.parse(graph).nodes.map((n: any) => [n.id, n.topic]));
      const groups = new Map<string, Record<string, unknown>>();
      for (const file of files(c.publicDir).filter(f => bank.test(f)).sort()) {
        if (file === "graph.json" || file === "en/graph.json") continue;
        const id = file.split("/").at(-1)!.slice(0,-5);
        const group = (file.startsWith("en/") ? "en:" : "id:") +
          (file.includes("l/") ? "lessons" : topics.get(id) ?? (id === "_combo" ? "compound" : "exams"));
        if (!groups.has(group)) groups.set(group, {});
        groups.get(group)![file] = JSON.parse(read(file));
      }
      for (const group of groups.values()) {
        const body = JSON.stringify(group);
        const file = "packs/" + createHash("sha256").update(body).digest("hex") + ".json";
        packs.set(file, body);
        integrity[file] = hash(body);
        for (const path of Object.keys(group)) paths[path] = file;
      }
    },
    transform(source, id) {
      if (!id.endsWith("/src/data.ts")) return;
      const marker = "/* bank manifest */ undefined";
      if (!source.includes(marker)) throw new Error("Update the offline content loader");
      return source.replace(marker, () => JSON.stringify({ paths, integrity }));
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
      mkdirSync(join(output, "packs"), { recursive: true });
      for (const [file, body] of packs) writeFileSync(join(output, file), body);
      // Compare against the public files Vite actually copied. This also
      // catches content edited between config resolution and the final build.
      const unpacked = new Map<string, unknown>();
      for (const file of packs.keys()) {
        const pack = JSON.parse(readFileSync(join(output, file), "utf8"));
        for (const [key, value] of Object.entries(pack)) unpacked.set(key, value);
      }
      for (const file of files(output).filter(f => /^(?:en\/)?[ql]\/.*\.json$/.test(f))) {
        const original = JSON.parse(readFileSync(join(output, file), "utf8"));
        if (JSON.stringify(unpacked.get(file)) !== JSON.stringify(original))
          throw new Error("Content bundle mismatch for " + file);
        unpacked.delete(file);
      }
      if (unpacked.size) throw new Error("Unexpected bundled file " + unpacked.keys().next().value);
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
