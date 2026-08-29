import { normalizeText } from "../utils.js";
import { aiUnavailable } from "../errors.js";

const INTENTS = ["BALANCE_INQUIRY", "PROFILE_CORRECTION", "NAME_CORRECTION", "DOB_CORRECTION", "BANK_DETAIL_ASSISTANCE", "CLAIM_ASSISTANCE", "CLAIM_STATUS", "MEMBER_ID_REVIEW", "GRIEVANCE_ASSISTANCE", "UNKNOWN"];

export class MockAiProvider {
  async classifyIntent(text) {
    const normalized = normalizeText(text);
    if (!normalized) return low("UNKNOWN", "Please type what you need help with.");
    const hasName = /name|naam|nam|नाम/.test(normalized);
    const hasMoney = /pf|paisa|withdraw|advance|निकाल|nikal|claim/.test(normalized);
    if (hasName && hasMoney) return result("PROFILE_CORRECTION", "HIGH", { field: "name", possibleSecondIntent: "CLAIM_ASSISTANCE" }, "Ask which task should happen first.", true);
    if (hasName) return result("NAME_CORRECTION", "HIGH", { field: "name" }, "Check profile and document mismatch.", true);
    if (/dob|date of birth|janam|जन्म/.test(normalized)) return result("DOB_CORRECTION", "HIGH", { field: "dob" }, "Check date of birth mismatch.", true);
    if (/balance|passbook|kitna|बैलेंस/.test(normalized)) return result("BALANCE_INQUIRY", "HIGH", {}, "Show member balances.", false);
    if (/status|pending|track|कहाँ/.test(normalized)) return result("CLAIM_STATUS", "HIGH", {}, "Explain latest claim status.", false);
    if (/grievance|complaint|शिकायत/.test(normalized)) return result("GRIEVANCE_ASSISTANCE", "HIGH", {}, "Draft a grievance from mock claim timeline.", true);
    if (/member|uan|transfer|consolidat|merge/.test(normalized)) return result("MEMBER_ID_REVIEW", "HIGH", {}, "Show Member IDs and transfer guidance.", false);
    if (hasMoney) return result("CLAIM_ASSISTANCE", "HIGH", { claimType: "WITHDRAWAL_ADVANCE" }, "Prepare claim guidance.", true);
    return low("UNKNOWN", "I understood that you need help with your PF account, but I am not sure whether you want to correct your profile, check balance, or track a claim.");
  }

  async extractDocument({ documentType, scenario }) {
    if (scenario === "low-confidence") {
      return {
        confidence: "NEEDS_REVIEW",
        fields: {
          full_name: { value: "Rajesh Kumar Sh", confidence: 0.62 },
          account_number: { value: "", confidence: 0.2 },
          ifsc: { value: "SBIN0001234", confidence: 0.91 }
        },
        warnings: ["Account number could not be read confidently."]
      };
    }
    return {
      confidence: "HIGH",
      fields: {
        full_name: { value: documentType === "identity" ? "Rajesh Kumar Sharma" : "Rajesh Kumar", confidence: 0.98 },
        account_number: { value: "123456789012", confidence: 0.94 },
        ifsc: { value: "SBIN0001234", confidence: 0.99 }
      },
      warnings: []
    };
  }

  async draftGrievance(profile, claim, explanation) {
    return `Subject: Request for update on pending EPFO claim\n\nI am ${profile.name}, using a fictional demo UAN ending ${profile.uan.slice(-4)} in this prototype. My mock claim ${claim.id} is shown as pending with employer. ${explanation}\n\nPlease review the pending action and share the next update.\n\nNote: This is an AI-generated demo draft and was not sent to any government system.`;
  }

  async transcribe() {
    return { text: "Mera naam galat hai aur PF ka paisa bhi nikalna hai", language: "hi", confidence: "HIGH" };
  }
}

export class OpenAiProvider {
  constructor(config) {
    this.config = config;
  }

  async classifyIntent() {
    if (!this.config.openaiApiKey) throw aiUnavailable();
    throw aiUnavailable();
  }

  async extractDocument() {
    if (!this.config.openaiApiKey) throw aiUnavailable();
    throw aiUnavailable();
  }

  async draftGrievance(profile, claim, explanation) {
    if (!this.config.openaiApiKey) throw aiUnavailable();
    return new MockAiProvider().draftGrievance(profile, claim, explanation);
  }
}

export function validateIntentResult(value) {
  if (!value || !INTENTS.includes(value.intent) || !["HIGH", "NEEDS_REVIEW", "LOW"].includes(value.confidence)) return low("UNKNOWN", "AI output could not be verified. Please type your request another way.");
  return value;
}

function result(intent, confidence, entities, nextRecommendedAction, requiresConfirmation) {
  return { intent, confidence, entities, missingInformation: [], nextRecommendedAction, requiresConfirmation };
}

function low(intent, nextRecommendedAction) {
  return { intent, confidence: "LOW", entities: {}, missingInformation: ["clarification"], nextRecommendedAction, requiresConfirmation: false };
}
