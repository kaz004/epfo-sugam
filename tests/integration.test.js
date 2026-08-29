import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../src/backend/app.js";
import { setupDatabase } from "../src/backend/data/database.js";

async function withServer(fn) {
  await setupDatabase({ reset: true });
  const server = createServer(createApp());
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

async function login(base) {
  const res = await fetch(`${base}/api/v1/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ uan: "100987654321", otp: "123456" }) });
  assert.equal(res.status, 200);
  return res.headers.get("set-cookie").split(";")[0];
}

test("API to service to repository profile workflow", async () => {
  await withServer(async (base) => {
    const cookie = await login(base);
    const profile = await fetch(`${base}/api/v1/profiles/profile-rajesh`, { headers: { cookie } }).then((res) => res.json());
    assert.equal(profile.profile.mismatch.name.status, "POSSIBLE_MATCH");
  });
});

test("document extraction validates quality and stores metadata", async () => {
  await withServer(async (base) => {
    const cookie = await login(base);
    const res = await fetch(`${base}/api/v1/documents/extract`, { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify({ profileId: "profile-rajesh", documentType: "identity", fileName: "mock.png", mimeType: "image/png", size: 120000, scenario: "clear" }) });
    const body = await res.json();
    assert.equal(res.status, 200);
    assert.equal(body.quality.status, "READABLE");
    assert.equal(body.extraction.fields.full_name.value, "Rajesh Kumar Sharma");
  });
});

test("authorization prevents cross-profile access", async () => {
  await withServer(async (base) => {
    const cookie = await login(base);
    const res = await fetch(`${base}/api/v1/profiles/profile-unknown`, { headers: { cookie } });
    assert.equal(res.status, 403);
  });
});

test("sync endpoint rejects duplicate idempotency key", async () => {
  await withServer(async (base) => {
    const cookie = await login(base);
    const payload = { operations: [{ id: "local-12345678", profileId: "profile-rajesh", operationType: "PROFILE_CORRECTION", payloadVersion: 1, payload: { field: "name" } }] };
    const headers = { "content-type": "application/json", cookie, "idempotency-key": "demo-sync-key" };
    assert.equal((await fetch(`${base}/api/v1/sync`, { method: "POST", headers, body: JSON.stringify(payload) })).status, 200);
    assert.equal((await fetch(`${base}/api/v1/sync`, { method: "POST", headers, body: JSON.stringify(payload) })).status, 409);
  });
});
