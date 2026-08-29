import test from "node:test";
import assert from "node:assert/strict";
import { compareNames, explainClaimStatus, assessDocumentQuality, grievanceRules } from "../src/backend/rules.js";
import { validateBankFields } from "../src/backend/schemas.js";
import { MockAiProvider, validateIntentResult } from "../src/backend/ai/providers.js";

test("intent normalization maps Hinglish profile correction", async () => {
  const ai = new MockAiProvider();
  const result = validateIntentResult(await ai.classifyIntent("mera naam correction krna h"));
  assert.equal(result.intent, "NAME_CORRECTION");
  assert.equal(result.confidence, "HIGH");
});

test("ambiguous name plus withdrawal asks for controlled next step", async () => {
  const ai = new MockAiProvider();
  const result = await ai.classifyIntent("Mera naam galat hai aur PF ka paisa bhi nikalna hai");
  assert.equal(result.intent, "PROFILE_CORRECTION");
  assert.equal(result.entities.possibleSecondIntent, "CLAIM_ASSISTANCE");
});

test("name matching detects possible match without irreversible decision", () => {
  const result = compareNames("Rajesh Kumar", "Rajesh Kumar Sharma");
  assert.equal(result.status, "POSSIBLE_MATCH");
});

test("IFSC and account shape validation is deterministic", () => {
  const result = validateBankFields({ account_number: { value: "123456789012" }, ifsc: { value: "SBIN0001234" } });
  assert.equal(result.ifscShape, true);
  assert.equal(result.accountNumberShape, true);
});

test("claim status explanation avoids raw status jargon", () => {
  assert.match(explainClaimStatus("PENDING_EMPLOYER"), /waiting for employer-side action/);
});

test("document quality rejects poor images before extraction", () => {
  const result = assessDocumentQuality({ mimeType: "image/png", size: 1000, scenario: "poor" });
  assert.equal(result.status, "NEEDS_RETAKE");
});

test("grievance threshold is explainable", () => {
  const result = grievanceRules({ status: "PENDING_EMPLOYER", submittedAt: "2026-07-01T10:00:00.000Z" });
  assert.equal(result.canDraft, true);
});
