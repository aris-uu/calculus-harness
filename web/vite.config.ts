import { defineConfig } from "vite";
import { results } from "./results-server.ts";
import { studio } from "./server/studio.ts";
export default defineConfig({ base: "./", plugins: [results(), studio()], server: { port: Number(process.env.PORT ?? 5178), strictPort: true, fs: { allow: ["."] } }, build: { target: "es2022", chunkSizeWarningLimit: 1500 } });
