// Fails the build if something personal, or a link to an unexpected site, is about to
// be published. This repository is public.
import { execSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";

const files = execSync("git ls-files --cached --others --exclude-standard -z", { encoding: "utf8" }).split("\0")
  .filter((f) => f && existsSync(f) && !/(^|\/)ocr\/|^package-lock\.json$|^scripts\/check-privacy\.js$/.test(f));
const problems = [];
for (const f of files) {
  if (/\.(jpe?g|heic|csv|env|pem)$/i.test(f)) problems.push(`${f}: photo, data or key file`);
  if (/\.(png|woff2?)$/i.test(f)) continue;
  const text = readFileSync(f, "utf8");
  for (const [m] of text.matchAll(/[\w.+-]+@[\w-]+(\.[\w-]+)*\.(com|edu|org|net|io|me|co|uk)\b/g)) problems.push(`${f}: email address (${m.slice(0, 2)}…)`);
  if (/"app":\s*"(training-hub|engine-room-sync)"/.test(text) || /"(avgHr|maxHr)":\s*\d/.test(text)) problems.push(`${f}: exported training data`);
  if (/^(src|app|docs|public)\//.test(f)) {
    for (const [, host] of text.matchAll(/https?:\/\/([\w.-]+)/g)) {
      // Names inside libraries and SVG, not places the app contacts; the page's policy blocks them anyway
      const sync = ["api.github.com", "github.com"].includes(host); // optional private sync
      if (!sync && !["www.w3.org", "reactjs.org", "cdn.jsdelivr.net"].includes(host)) problems.push(`${f}: link to ${host}`);
    }
  }
}
if (!/Content-Security-Policy[^>]*connect-src 'self' https:\/\/api\.github\.com;/.test(readFileSync("docs/index.html", "utf8"))) problems.push("docs/index.html: security policy missing");
if (problems.length) { console.error(`Privacy check failed:\n  ${[...new Set(problems)].join("\n  ")}`); process.exit(1); }
console.log(`Privacy check passed (${files.length} files)`);
