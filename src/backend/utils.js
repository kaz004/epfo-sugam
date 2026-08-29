import crypto from "node:crypto";

export const json = (res, status, body, headers = {}) => {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...headers });
  res.end(JSON.stringify(body));
};

export const requestId = () => crypto.randomUUID();
export const idempotencyKey = (prefix) => `${prefix}-${crypto.randomUUID()}`;
export const normalizeText = (value) => String(value || "").normalize("NFKC").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim().toLowerCase();

export function safeLog(fields) {
  console.log(JSON.stringify({ level: "info", ...fields }));
}

export function parseCookies(header = "") {
  return Object.fromEntries(header.split(";").map((part) => part.trim().split("=")).filter(([k, v]) => k && v).map(([k, v]) => [k, decodeURIComponent(v)]));
}

export function createSessionToken() {
  return crypto.randomBytes(32).toString("hex");
}
