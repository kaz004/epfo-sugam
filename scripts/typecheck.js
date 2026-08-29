import { readFile } from "node:fs/promises";

const modules = [
  "src/backend/config.js",
  "src/backend/errors.js",
  "src/backend/schemas.js",
  "src/backend/rules.js",
  "src/backend/repositories.js",
  "src/backend/services.js",
  "src/backend/app.js",
  "server/index.js"
];

for (const module of modules) {
  await import(`../${module}`);
}

const appJs = await readFile("public/app.js", "utf8");
const requiredFunctions = ["renderLogin", "loadProfiles", "submitIntent", "extractDocument", "prepareCorrection", "syncQueue"];
const missing = requiredFunctions.filter((name) => !appJs.includes(`function ${name}`) && !appJs.includes(`async function ${name}`));
if (missing.length) {
  console.error(`Missing frontend functions: ${missing.join(", ")}`);
  process.exit(1);
}
console.log("Type and contract checks passed.");
