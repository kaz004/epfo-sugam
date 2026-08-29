import { readFile } from "node:fs/promises";

const html = await readFile("public/index.html", "utf8");
const css = await readFile("public/styles.css", "utf8");
const js = await readFile("public/app.js", "utf8");
const checks = [
  ["viewport", html.includes("viewport")],
  ["skip link", html.includes("skip-link")],
  ["focus visible", css.includes(":focus-visible")],
  ["service worker", js.includes("serviceWorker")],
  ["offline state", js.includes("Offline")],
  ["mock disclosure", js.includes("no real EPFO")]
];
const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
if (failed.length) {
  console.error(`Accessibility/security audit failed: ${failed.join(", ")}`);
  process.exit(1);
}
console.log("Static accessibility and security audit passed.");
