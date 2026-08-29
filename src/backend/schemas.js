import { validationError } from "./errors.js";

const uanRe = /^\d{12}$/;
const profileIdRe = /^profile-[a-z]+$/;
const ifscRe = /^[A-Z]{4}0[A-Z0-9]{6}$/;

export function requireString(obj, key, { min = 1, max = 500 } = {}) {
  const value = obj?.[key];
  if (typeof value !== "string" || value.trim().length < min || value.length > max) {
    throw validationError("Please check the highlighted fields.", [{ field: key, message: `${key} must be ${min}-${max} characters.` }]);
  }
  return value.trim();
}

export function validateLogin(body) {
  const uan = requireString(body, "uan", { min: 12, max: 12 });
  const otp = requireString(body, "otp", { min: 6, max: 6 });
  if (!uanRe.test(uan) || !/^\d{6}$/.test(otp)) throw validationError("Enter a valid demo UAN and 6 digit OTP.");
  return { uan, otp };
}

export function validateProfileId(id) {
  if (!profileIdRe.test(String(id || ""))) throw validationError("Invalid profile reference.");
  return id;
}

export function validateIntent(body) {
  const profileId = validateProfileId(body?.profileId);
  const text = requireString(body, "text", { min: 1, max: 500 });
  return { profileId, text };
}

export function validateCorrection(body) {
  const profileId = validateProfileId(body?.profileId);
  const field = requireString(body, "field", { min: 3, max: 24 });
  const proposedValue = requireString(body, "proposedValue", { min: 2, max: 120 });
  return { profileId, field, proposedValue, documentId: body.documentId || null };
}

export function validateDocument(body) {
  const profileId = validateProfileId(body?.profileId);
  const documentType = requireString(body, "documentType", { min: 4, max: 40 });
  const fileName = requireString(body, "fileName", { min: 1, max: 160 });
  const mimeType = requireString(body, "mimeType", { min: 5, max: 80 });
  const size = Number(body?.size || 0);
  const scenario = String(body?.scenario || "clear");
  if (!Number.isFinite(size) || size < 1 || size > 5_000_000) throw validationError("Upload a document under 5 MB.");
  if (!["image/jpeg", "image/png", "application/pdf"].includes(mimeType)) throw validationError("Upload JPG, PNG, or PDF only.");
  if (!/\.(jpg|jpeg|png|pdf)$/i.test(fileName)) throw validationError("The document file type is not supported.");
  return { profileId, documentType, fileName, mimeType, size, scenario };
}

export function validateClaim(body) {
  const profileId = validateProfileId(body?.profileId);
  const type = requireString(body, "type", { min: 3, max: 40 });
  const purpose = requireString(body, "purpose", { min: 3, max: 200 });
  return { profileId, type, purpose };
}

export function validateGrievance(body) {
  return { profileId: validateProfileId(body?.profileId), claimId: requireString(body, "claimId", { min: 5, max: 80 }) };
}

export function validateSync(body, idempotencyHeader) {
  const operations = Array.isArray(body?.operations) ? body.operations : null;
  if (!operations) throw validationError("Sync request must contain operations.");
  return {
    idempotencyKey: idempotencyHeader || requireString(body, "idempotencyKey", { min: 8, max: 120 }),
    operations: operations.map((op, index) => {
      if (!op || typeof op !== "object") throw validationError("Invalid sync operation.", [{ field: `operations.${index}` }]);
      return {
        id: requireString(op, "id", { min: 8, max: 120 }),
        profileId: validateProfileId(op.profileId),
        operationType: requireString(op, "operationType", { min: 3, max: 40 }),
        payloadVersion: Number(op.payloadVersion || 1),
        payload: op.payload && typeof op.payload === "object" ? op.payload : {}
      };
    })
  };
}

export function validateBankFields(fields) {
  const account = String(fields.account_number?.value || "").replace(/\s/g, "");
  const ifsc = String(fields.ifsc?.value || "").toUpperCase();
  return {
    accountNumberShape: /^\d{9,18}$/.test(account),
    ifscShape: ifscRe.test(ifsc),
    message: ifscRe.test(ifsc) ? "The extracted IFSC matches the expected format." : "The IFSC format needs review."
  };
}
