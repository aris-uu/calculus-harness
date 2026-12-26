import { defineConfig } from "vite";
import { fake } from "./dev/fake/plugin.ts";
import { results } from "./results-server.ts";
export default defineConfig({ base: "./", plugins: [results(), fake()], server: { port: Number(process.env.PORT ?? 5178), strictPort: true, fs: { allow: ["."] } }, build: { target: "es2022", chunkSizeWarningLimit: 1500 } });
