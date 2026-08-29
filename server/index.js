import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config } from "../src/backend/config.js";
import { createApp } from "../src/backend/app.js";
import { setupDatabase } from "../src/backend/data/database.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const staticRoot = path.join(root, config.nodeEnv === "production" && existsSync(path.join(root, "dist")) ? "dist" : "public");

const app = createApp();
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json"
};

async function serveStatic(req, res) {
  const rawUrl = new URL(req.url, `http://${req.headers.host}`);
  let pathname = decodeURIComponent(rawUrl.pathname);
  if (pathname === "/") pathname = "/index.html";
  const filePath = path.normalize(path.join(staticRoot, pathname));
  if (!filePath.startsWith(staticRoot)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  try {
    const body = await readFile(filePath);
    res.writeHead(200, {
      "content-type": mime[path.extname(filePath)] || "application/octet-stream",
      "cache-control": config.nodeEnv === "production" ? "public, max-age=3600" : "no-store"
    });
    res.end(body);
  } catch {
    const body = await readFile(path.join(staticRoot, "index.html"));
    res.writeHead(200, { "content-type": mime[".html"], "cache-control": "no-store" });
    res.end(body);
  }
}

export async function startServer() {
  await setupDatabase({ reset: false });
  const server = createServer(async (req, res) => {
    if (req.url?.startsWith("/api/") || req.url === "/health" || req.url === "/ready") {
      await app(req, res);
      return;
    }
    await serveStatic(req, res);
  });
  server.listen(config.port, () => {
    console.log(JSON.stringify({ level: "info", event: "server_started", port: config.port, mode: config.nodeEnv }));
  });
  return server;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await startServer();
}
