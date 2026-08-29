import { normalizeText } from "./utils.js";

export function compareNames(epfoName, identityName) {
  const epfo = normalizeText(epfoName);
  const identity = normalizeText(identityName);
  if (!epfo || !identity) return { status: "UNAVAILABLE", explanation: "One of the records is unavailable." };
  if (epfo === identity) return { status: "MATCH", explanation: "The names match after normalization." };
  const epfoParts = new Set(epfo.split(" "));
  const identityParts = new Set(identity.split(" "));
  const shared = [...epfoParts].filter((part) => identityParts.has(part)).length;
  if (shared >= Math.min(epfoParts.size, identityParts.size) && shared > 0) {
    return {
      status: "POSSIBLE_MATCH",
      explanation: `Your PF record says "${epfoName}", while the mock identity document says "${identityName}". The names are similar but should be reviewed before submission.`
    };
  }
  return {
    status: "MISMATCH",
    explanation: `Your PF record says "${epfoName}", while the mock identity document says "${identityName}". This difference may block downstream requests.`
  };
}

export function explainClaimStatus(status) {
  const map = {
    PENDING_EMPLOYER: "Your request is currently waiting for employer-side action. No payment has been made yet.",
    DRAFT: "This request is still a local draft and has not been sent anywhere.",
    PREPARED_NOT_SUBMITTED: "This request is prepared for review. Demo Mode prevents real EPFO submission.",
    DEMO_PREPARED: "The correction summary is prepared. Demo Mode: no request was sent to EPFO.",
    APPROVED: "This mock claim is marked approved in demo data.",
    REJECTED: "This mock claim is marked rejected. Review the reason before trying again."
  };
  return map[status] || "We do not have enough verified information to explain this status.";
}

export function profileCorrectionRules(profile, field, proposedValue) {
  const current = profile[field] || profile.name;
  const match = field === "name" ? compareNames(current, proposedValue) : { status: current === proposedValue ? "MATCH" : "MISMATCH" };
  return {
    allowed: Boolean(proposedValue),
    requiresDocument: true,
    requiresHumanConfirmation: true,
    currentValue: current,
    proposedValue,
    match,
    summary: `Profile correction: ${field}. Current mock PF record: ${current}. Proposed value: ${proposedValue}.`
  };
}

export function claimRules(profile, type, purpose) {
  const missingInformation = [];
  if (profile.alerts.includes("POSSIBLE_NAME_MISMATCH")) missingInformation.push("Review the name mismatch before a withdrawal request.");
  return {
    eligibleForDemoPreparation: true,
    requiresConfirmation: true,
    missingInformation,
    documentRequirements: type === "MEDICAL_ADVANCE" ? ["Mock identity document", "Medical purpose note"] : ["Mock identity document"],
    explanation: missingInformation.length ? "A profile issue may affect this request. Fixing it first can prevent rejection." : "The prototype can prepare a mock request for review."
  };
}

export function assessDocumentQuality({ mimeType, size, scenario }) {
  if (!["image/jpeg", "image/png", "application/pdf"].includes(mimeType)) return { status: "REJECTED", message: "Unsupported document type." };
  if (size > 5_000_000) return { status: "REJECTED", message: "Document is larger than 5 MB." };
  if (scenario === "poor" || scenario === "dark" || scenario === "cropped") {
    return { status: "NEEDS_RETAKE", message: "The document looks difficult to read. Please move to better lighting and keep the entire document inside the frame." };
  }
  return { status: "READABLE", message: "The document is clear enough for demo extraction." };
}

export function grievanceRules(claim, now = new Date("2026-08-28T00:00:00.000Z")) {
  const submitted = claim.submittedAt ? new Date(claim.submittedAt) : null;
  const ageDays = submitted ? Math.floor((now - submitted) / 86_400_000) : 0;
  return {
    canDraft: claim.status === "PENDING_EMPLOYER" && ageDays >= 21,
    ageDays,
    explanation: ageDays >= 21 ? "This mock claim has been pending long enough for a grievance draft in the prototype." : "This mock claim has not crossed the demo threshold."
  };
}
