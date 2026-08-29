import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { config } from "../config.js";
import { seedData } from "./seed.js";

let cache = null;

export async function setupDatabase({ reset = false } = {}) {
  await mkdir(path.dirname(config.databaseFile), { recursive: true });
  if (reset || !existsSync(config.databaseFile)) {
    cache = seedData({ demoOtp: config.demoOtp });
    await saveDb(cache);
    return cache;
  }
  cache = JSON.parse(await readFile(config.databaseFile, "utf8"));
  return cache;
}

export async function getDb() {
  if (!cache) await setupDatabase({ reset: false });
  return structuredClone(cache);
}

export async function saveDb(db) {
  cache = structuredClone(db);
  await writeFile(config.databaseFile, JSON.stringify(cache, null, 2));
}

export async function transaction(mutator) {
  const db = await getDb();
  const result = await mutator(db);
  await saveDb(db);
  return result;
}
