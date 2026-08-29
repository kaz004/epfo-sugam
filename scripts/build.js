import { mkdir, cp, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const dist = path.join(root, "dist");
await rm(dist, { recursive: true, force: true });
await mkdir(dist, { recursive: true });
await cp(path.join(root, "public"), dist, { recursive: true });
const outputs = path.join(root, "outputs");
if (existsSync(outputs)) {
  await mkdir(path.join(dist, "submission"), { recursive: true });
  await cp(outputs, path.join(dist, "submission"), { recursive: true });
}
await writeFile(path.join(dist, "build.json"), JSON.stringify({ builtAt: new Date().toISOString(), mode: "production" }, null, 2));
console.log("Production static assets built in dist/");
