import { config } from "./config.js";
import { sendError, notFoundError, validationError } from "./errors.js";
import { json, parseCookies, requestId as createRequestId, safeLog } from "./utils.js";
import { validateLogin, validateIntent, validateCorrection, validateDocument, validateClaim, validateGrievance, validateSync, validateProfileId } from "./schemas.js";
import { authService, profileService, assistantService, documentService, claimService, grievanceService, syncService, healthService } from "./services.js";

export function createApp() {
  return async function app(req, res) {
    const startedAt = Date.now();
    const requestId = req.headers["x-request-id"] || createRequestId();
    setSecurityHeaders(req, res, requestId);
    try {
      if (req.method === "OPTIONS") return json(res, 204, {}, { "x-request-id": requestId });
      const url = new URL(req.url, `http://${req.headers.host}`);
      if (url.pathname === "/health") return json(res, 200, { status: "ok" }, { "x-request-id": requestId });
      if (url.pathname === "/ready") return json(res, 200, healthService.ready(), { "x-request-id": requestId });

      const body = ["POST", "PUT", "PATCH"].includes(req.method) ? await readJson(req) : {};
      const user = await maybeUser(req);
      const reply = (status, payload, headers = {}) => json(res, status, payload, { "x-request-id": requestId, ...headers });

      if (req.method === "POST" && url.pathname === "/api/v1/auth/login") {
        const result = await authService.login(validateLogin(body));
        return reply(200, { user: result.user, expiresAt: result.expiresAt }, { "set-cookie": cookie(result.token) });
      }
      if (req.method === "POST" && url.pathname === "/api/v1/auth/logout") {
        await authService.logout(parseCookies(req.headers.cookie).sugam_session);
        return reply(200, { ok: true }, { "set-cookie": cookie("", true) });
      }
      if (req.method === "GET" && url.pathname === "/api/v1/auth/session" && !user) {
        return reply(200, { user: null });
      }

      const authed = user || (await authService.currentUser(parseCookies(req.headers.cookie).sugam_session));

      if (req.method === "GET" && url.pathname === "/api/v1/auth/session") return reply(200, { user: publicUser(authed) });
      if (req.method === "GET" && url.pathname === "/api/v1/profiles") return reply(200, { profiles: await profileService.list(authed) });
      if (req.method === "GET" && url.pathname.startsWith("/api/v1/profiles/")) {
        const profileId = validateProfileId(url.pathname.split("/")[4]);
        return reply(200, { profile: await profileService.get(authed, profileId) });
      }
      if (req.method === "POST" && url.pathname === "/api/v1/assistant/intent") return reply(200, await assistantService.intent(authed, validateIntent(body)));
      if (req.method === "POST" && url.pathname === "/api/v1/assistant/transcribe") return reply(200, await assistantService.transcribe(authed, validateProfileId(body.profileId)));
      if (req.method === "POST" && url.pathname === "/api/v1/documents/extract") return reply(200, await documentService.extract(authed, validateDocument(body)));
      if (req.method === "POST" && url.pathname === "/api/v1/profile/corrections/prepare") return reply(200, await profileService.prepareCorrection(authed, validateCorrection(body), requestId));
      if (req.method === "POST" && url.pathname === "/api/v1/claims/prepare") return reply(200, await claimService.prepare(authed, validateClaim(body), requestId));
      if (req.method === "GET" && url.pathname.startsWith("/api/v1/claims/")) return reply(200, await claimService.status(authed, url.pathname.split("/")[4]));
      if (req.method === "POST" && url.pathname === "/api/v1/grievances/draft") return reply(200, await grievanceService.draft(authed, validateGrievance(body)));
      if (req.method === "POST" && url.pathname === "/api/v1/sync") return reply(200, await syncService.sync(authed, validateSync(body, req.headers["idempotency-key"])));

      throw notFoundError("Route not found.");
    } catch (err) {
      sendError(res, err, requestId);
    } finally {
      safeLog({ requestId, method: req.method, path: req.url?.split("?")[0], durationMs: Date.now() - startedAt });
    }
  };
}

async function maybeUser(req) {
  const token = parseCookies(req.headers.cookie).sugam_session;
  if (!token) return null;
  try {
    return await authService.currentUser(token);
  } catch {
    return null;
  }
}

async function readJson(req) {
  const type = req.headers["content-type"] || "";
  if (!type.includes("application/json")) throw validationError("Use application/json requests.");
  let raw = "";
  for await (const chunk of req) {
    raw += chunk;
    if (Buffer.byteLength(raw) > config.maxJsonBytes) throw validationError("Request is too large.");
  }
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    throw validationError("Malformed JSON request.");
  }
}

function setSecurityHeaders(req, res, requestId) {
  const origin = req.headers.origin || config.allowedOrigin;
  const allowed = origin === config.allowedOrigin ? origin : config.allowedOrigin;
  res.setHeader("x-request-id", requestId);
  res.setHeader("x-content-type-options", "nosniff");
  res.setHeader("x-frame-options", "DENY");
  res.setHeader("referrer-policy", "no-referrer");
  res.setHeader("permissions-policy", "camera=(), geolocation=()");
  res.setHeader("content-security-policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; manifest-src 'self'");
  res.setHeader("access-control-allow-origin", allowed);
  res.setHeader("access-control-allow-credentials", "true");
  res.setHeader("access-control-allow-methods", "GET,POST,OPTIONS");
  res.setHeader("access-control-allow-headers", "content-type,idempotency-key,x-request-id");
}

function cookie(token, clear = false) {
  const attrs = ["HttpOnly", "SameSite=Lax", "Path=/"];
  if (config.nodeEnv === "production") attrs.push("Secure");
  if (clear) attrs.push("Max-Age=0");
  return `sugam_session=${encodeURIComponent(token)}; ${attrs.join("; ")}`;
}

function publicUser(user) {
  return { id: user.id, displayName: user.displayName, uan: user.uan, profileIds: user.profileIds };
}
