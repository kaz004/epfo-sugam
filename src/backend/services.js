import crypto from "node:crypto";
import { config } from "./config.js";
import { authError, forbiddenError, notFoundError } from "./errors.js";
import { createSessionToken, idempotencyKey } from "./utils.js";
import { hashOtp } from "./data/seed.js";
import { userRepository, profileRepository, claimRepository, documentRepository, grievanceRepository, syncRepository } from "./repositories.js";
import { compareNames, explainClaimStatus, profileCorrectionRules, claimRules, assessDocumentQuality, grievanceRules } from "./rules.js";
import { MockAiProvider, OpenAiProvider, validateIntentResult } from "./ai/providers.js";
import { validateBankFields } from "./schemas.js";

const aiProvider = config.aiProvider === "openai" ? new OpenAiProvider(config) : new MockAiProvider();

export const authService = {
  async login({ uan, otp }) {
    const user = await userRepository.findByUan(uan);
    if (!user || user.otpHash !== hashOtp(otp)) throw authError();
    const token = createSessionToken();
    const expiresAt = new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString();
    await userRepository.createSession(user.id, token, expiresAt);
    return { token, user: publicUser(user), expiresAt };
  },
  async currentUser(token) {
    if (!token) throw authError();
    const found = await userRepository.findSession(token);
    if (!found) throw authError();
    return found.user;
  },
  async logout(token) {
    if (token) await userRepository.deleteSession(token);
  }
};

export const authorizationService = {
  ensureProfile(user, profileId) {
    if (!user.profileIds.includes(profileId)) throw forbiddenError();
  }
};

export const profileService = {
  async list(user) {
    return profileRepository.listForUser(user);
  },
  async get(user, profileId) {
    authorizationService.ensureProfile(user, profileId);
    const profile = await profileRepository.getProfile(profileId);
    const nameMatch = compareNames(profile.name, profile.identity?.fullName);
    return { ...profile, mismatch: { name: nameMatch }, claims: await claimRepository.listByProfile(profileId) };
  },
  async prepareCorrection(user, input, requestId) {
    authorizationService.ensureProfile(user, input.profileId);
    const profile = await profileRepository.getProfile(input.profileId);
    const rules = profileCorrectionRules(profile, input.field, input.proposedValue);
    const correction = await claimRepository.createCorrection(input.profileId, input.field, input.proposedValue, input.documentId, idempotencyKey(`correction-${requestId}`));
    return { correction, rules, demoMode: true, message: "Demo Mode: No request was sent to EPFO." };
  }
};

export const assistantService = {
  async intent(user, input) {
    authorizationService.ensureProfile(user, input.profileId);
    const aiResult = validateIntentResult(await aiProvider.classifyIntent(input.text));
    return { ...aiResult, aiGenerated: true, provider: config.aiProvider, disclosure: "AI assistance is advisory. You confirm before any mock submission is prepared." };
  },
  async transcribe(user, profileId) {
    authorizationService.ensureProfile(user, profileId);
    return aiProvider.transcribe();
  }
};

export const documentService = {
  async extract(user, input) {
    authorizationService.ensureProfile(user, input.profileId);
    const quality = assessDocumentQuality(input);
    if (quality.status !== "READABLE") return { quality, extraction: null, document: null };
    const extraction = await aiProvider.extractDocument(input);
    const validation = validateBankFields(extraction.fields);
    const document = await documentRepository.saveMetadata(input.profileId, input.documentType, quality, extraction, "mock-ai");
    return { quality, extraction, validation, document };
  }
};

export const claimService = {
  async prepare(user, input, requestId) {
    authorizationService.ensureProfile(user, input.profileId);
    const profile = await profileRepository.getProfile(input.profileId);
    const rules = claimRules(profile, input.type, input.purpose);
    const claim = await claimRepository.createPrepared(input.profileId, input.type, input.purpose, idempotencyKey(`claim-${requestId}`));
    return { claim, rules, demoMode: true, message: "Demo Mode: no request was sent to EPFO." };
  },
  async status(user, claimId) {
    const claim = await claimRepository.getById(claimId);
    authorizationService.ensureProfile(user, claim.profileId);
    return { claim, explanation: explainClaimStatus(claim.status) };
  }
};

export const grievanceService = {
  async draft(user, { profileId, claimId }) {
    authorizationService.ensureProfile(user, profileId);
    const profile = await profileRepository.getProfile(profileId);
    const claim = await claimRepository.getById(claimId);
    if (claim.profileId !== profileId) throw notFoundError("Claim not found for this profile.");
    const rules = grievanceRules(claim);
    const draft = await aiProvider.draftGrievance(profile, claim, rules.explanation);
    const saved = await grievanceRepository.saveDraft(profileId, claimId, draft);
    return { ...saved, rules, disclosure: "AI-generated draft. Please review before using it outside this demo." };
  }
};

export const syncService = {
  async sync(user, input) {
    input.operations.forEach((op) => authorizationService.ensureProfile(user, op.profileId));
    const accepted = await syncRepository.apply(input.idempotencyKey, input.operations);
    return { accepted, status: "SYNCED" };
  }
};

export const healthService = {
  ready() {
    return {
      app: "running",
      database: "available",
      aiProvider: config.aiProvider,
      aiConfigured: config.aiProvider === "mock" || Boolean(config.openaiApiKey)
    };
  }
};

function publicUser(user) {
  return { id: user.id, displayName: user.displayName, uan: user.uan, profileIds: user.profileIds };
}
