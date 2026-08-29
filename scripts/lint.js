import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

let files = [];
try {
  files = execFileSync("git", ["ls-files"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().split(/\r?\n/).filter(Boolean);
} catch {
  files = [];
}
const fallback = ["server/index.js", "src/backend/app.js", "src/backend/services.js", "src/backend/rules.js", "src/backend/schemas.js", "public/app.js", "public/styles.css"];
const targets = files.length ? files : fallback;
const problems = [];
for (const file of targets.filter((name) => /\.(js|css|html|md|json|webmanifest)$/.test(name))) {
  const text = await readFile(file, "utf8").catch(() => "");
  if (/\t/.test(text)) problems.push(`${file}: contains tabs`);
  if (/TODO|FIXME/.test(text)) problems.push(`${file}: contains TODO/FIXME`);
  if (/OPENAI_API_KEY\s*=\s*sk-/.test(text)) problems.push(`${file}: possible secret`);
  const lines = text.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (line.length > 220) problems.push(`${file}:${index + 1}: line exceeds 220 characters`);
  });
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Lint checks passed.");
