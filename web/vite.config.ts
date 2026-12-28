import { defineConfig } from "vite";
import { results } from "./results-server.ts";
export default defineConfig({ base: "./", plugins: [results()], server: { port: Number(process.env.PORT ?? 5178), strictPort: true, fs: { allow: ["."] } }, build: { target: "es2022", chunkSizeWarningLimit: 1500 } });
