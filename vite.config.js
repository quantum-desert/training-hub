import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Source page lives in app/; the built site goes to docs/.
// GitHub Pages can serve either main /docs (direct) or main / (root),
// where index.html forwards to docs/.
export default defineConfig({
  root: "app",
  publicDir: "../public",
  plugins: [react()],
  base: "./",
  build: { outDir: "../docs", emptyOutDir: true },
});
