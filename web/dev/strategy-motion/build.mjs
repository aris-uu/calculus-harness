// Packs the mockup into one file that opens without a server:  node dev/strategy-motion/build.mjs  ->  dev/strategy-motion.html
import { build } from "vite";
import { writeFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
const here = fileURLToPath(new URL(".", import.meta.url));
/** KaTeX ships 20 fonts in 3 formats. Numbers and signs need one. */
const oneFont = { name: "one-font", enforce: "pre", transform: (code, id) => /katex.*\.css/.test(id) ? code.replace(/@font-face\s*\{[^}]*\}/g, f => /KaTeX_Main-Regular/.test(f) ? f.replace(/,\s*url\([^)]*\)\s*format\(["']?(woff|truetype)["']?\)/g, "") : "") : undefined };
const out = await build({ plugins: [oneFont], root: here, configFile: false, publicDir: false, logLevel: "warn", build: { write: false, target: "es2022", assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false } });
const files = out.output, text = f => String(f.code ?? f.source);
const js = files.filter(f => f.type === "chunk").map(text).join("\n").replaceAll("</script", "<\\/script"), css = files.filter(f => f.fileName.endsWith(".css")).map(text).join("\n").replace("min-height:100dvh;", ""); // framed, the page takes its height from the content
const page = `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Strategy animations</title><style>${css}</style></head>\n<body><main id="app"></main><script type="module">${js}</script></body></html>\n`;
if (process.argv[2]) { // a second, packed copy, for places with a size limit
  const z = gzipSync(js.replaceAll("<\\/script", "</script")).toString("base64");
  writeFileSync(process.argv[2], page.replace("</style>", () => "#app{min-height:666px}</style>").replace(/<script type="module">[^]*<\/script>/, () => `<script type="module">const s = document.createElement("script"); s.type = "module"; s.textContent = await new Response(new Blob([Uint8Array.from(atob("${z}"), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream("gzip"))).text(); document.body.append(s);</script>`));
}
writeFileSync(new URL("../strategy-motion.html", import.meta.url), page);
console.log(`${(page.length / 1024).toFixed(0)} KB, ${files.filter(f => f.type === "chunk").length} chunk`);
