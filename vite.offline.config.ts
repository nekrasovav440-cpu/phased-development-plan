// Сборка автономных офлайн-версий (не сборка TanStack Start):
//   vite build -c vite.offline.config.ts --mode instructor      → offline/instructor/index.html
//   vite build -c vite.offline.config.ts --mode methodologist   → offline/methodologist/index.html
// Папка offline/ лежит вне dist/, поэтому сборка Start её не затирает.
// Только клиентский код; весь JS и CSS встраивается в один HTML-файл.
import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const MODES = ["instructor", "methodologist"];

export default defineConfig(({ mode }) => {
  if (!MODES.includes(mode)) {
    throw new Error(`Укажите версию: --mode ${MODES.join(" | ")}`);
  }
  return {
    root: path.resolve(__dirname, "src/offline"),
    base: "./",
    publicDir: false,
    plugins: [react(), tailwindcss(), viteSingleFile()],
    resolve: { alias: { "@": path.resolve(__dirname, "src") } },
    build: {
      outDir: path.resolve(__dirname, "offline", mode),
      emptyOutDir: true,
    },
  };
});
