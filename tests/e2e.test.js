import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createApp } from "../src/backend/app.js";
import { setupDatabase } from "../src/backend/data/database.js";

test("hero demo journey reaches mock prepared submission", async () => {
  await setupDatabase({ reset: true });
  const server = createServer(createApp());
  await new Promise((resolve) => server.listen(0, resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const login = await fetch(`${base}/api/v1/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ uan: "100987654321", otp: "123456" }) });
    const cookie = login.headers.get("set-cookie").split(";")[0];
    const intent = await fetch(`${base}/api/v1/assistant/intent`, { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify({ profileId: "profile-rajesh", text: "Mera naam galat hai aur PF ka paisa bhi nikalna hai" }) }).then((res) => res.json());
    assert.equal(intent.intent, "PROFILE_CORRECTION");
    const document = await fetch(`${base}/api/v1/documents/extract`, { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify({ profileId: "profile-rajesh", documentType: "identity", fileName: "id.png", mimeType: "image/png", size: 12345, scenario: "clear" }) }).then((res) => res.json());
    const correction = await fetch(`${base}/api/v1/profile/corrections/prepare`, { method: "POST", headers: { "content-type": "application/json", cookie }, body: JSON.stringify({ profileId: "profile-rajesh", field: "name", proposedValue: document.extraction.fields.full_name.value, documentId: document.document.id }) }).then((res) => res.json());
    assert.equal(correction.demoMode, true);
    assert.match(correction.message, /No request was sent to EPFO/);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

test("failure path returns safe validation error for malformed input", async () => {
  await setupDatabase({ reset: true });
  const server = createServer(createApp());
  await new Promise((resolve) => server.listen(0, resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    const res = await fetch(`${base}/api/v1/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: "{\"uan\"" });
    const body = await res.json();
    assert.equal(res.status, 400);
    assert.equal(body.error.code, "VALIDATION_ERROR");
    assert.equal(JSON.stringify(body).includes("TypeError"), false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
