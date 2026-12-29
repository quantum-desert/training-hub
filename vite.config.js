import { createHash } from "node:crypto";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The page may only talk to its own site and to GitHub, for the optional private sync,
// so training data can't be sent anywhere else. Build only: the dev server needs inline scripts and a websocket.
const csp = () => ({
  name: "csp",
  apply: "build",
  transformIndexHtml: {
    order: "post",
    handler(html) {
      const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
        .map((m) => `'sha256-${createHash("sha256").update(m[1]).digest("base64")}'`);
      const policy = [
        "default-src 'none'", `script-src 'self' ${inline.join(" ")}`, "style-src 'self'", "font-src 'self'",
        "img-src 'self' data: blob:", "connect-src 'self' https://api.github.com", "worker-src 'self'", "manifest-src 'self'",
        "form-action 'none'", "base-uri 'none'",
      ].join("; ");
      return html.replace(/(<meta charset[^>]*>)/, `$1\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`);
    },
  },
});

// Source page lives in app/; the built site goes to docs/.
// GitHub Pages can serve either main /docs (direct) or main / (root),
// where index.html forwards to docs/.
export default defineConfig({
  root: "app",
  publicDir: "../public",
  plugins: [react(), csp()],
  base: "./",
  build: { outDir: "../docs", emptyOutDir: true },
});
