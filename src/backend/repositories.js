import { transaction, getDb } from "./data/database.js";
import { notFoundError, conflictError } from "./errors.js";

export const userRepository = {
  async findByUan(uan) {
    const db = await getDb();
    return db.users.find((user) => user.uan === uan) || null;
  },
  async createSession(userId, token, expiresAt) {
    return transaction((db) => {
      db.sessions = (db.sessions || []).filter((session) => session.expiresAt > new Date().toISOString());
      db.sessions.push({ token, userId, expiresAt, createdAt: new Date().toISOString() });
      return { token, userId, expiresAt };
    });
  },
  async findSession(token) {
    const db = await getDb();
    const session = (db.sessions || []).find((item) => item.token === token && item.expiresAt > new Date().toISOString());
    if (!session) return null;
    const user = db.users.find((item) => item.id === session.userId);
    return user ? { session, user } : null;
  },
  async deleteSession(token) {
    return transaction((db) => {
      db.sessions = (db.sessions || []).filter((item) => item.token !== token);
      return true;
    });
  }
};

export const profileRepository = {
  async listForUser(user) {
    const db = await getDb();
    return db.profiles.filter((profile) => user.profileIds.includes(profile.id));
  },
  async getProfile(profileId) {
    const db = await getDb();
    const profile = db.profiles.find((item) => item.id === profileId);
    if (!profile) throw notFoundError("Profile not found.");
    const identity = db.identities.find((item) => item.id === profile.identityRecordId) || null;
    const members = db.members.filter((item) => item.profileId === profileId);
    return { ...profile, identity, members };
  }
};

export const claimRepository = {
  async listByProfile(profileId) {
    const db = await getDb();
    return db.claims.filter((claim) => claim.profileId === profileId);
  },
  async getById(claimId) {
    const db = await getDb();
    const claim = db.claims.find((item) => item.id === claimId);
    if (!claim) throw notFoundError("Claim not found.");
    return claim;
  },
  async createPrepared(profileId, type, purpose, idempotencyKey) {
    return transaction((db) => {
      const existing = db.claims.find((claim) => claim.idempotencyKey === idempotencyKey);
      if (existing) return existing;
      const claim = {
        id: `claim-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        profileId,
        type,
        purpose,
        status: "PREPARED_NOT_SUBMITTED",
        idempotencyKey,
        submittedAt: null,
        updatedAt: new Date().toISOString()
      };
      db.claims.push(claim);
      return claim;
    });
  },
  async createCorrection(profileId, field, proposedValue, documentId, idempotencyKey) {
    return transaction((db) => {
      const existing = db.claims.find((claim) => claim.idempotencyKey === idempotencyKey);
      if (existing) return existing;
      const claim = {
        id: `correction-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        profileId,
        type: "PROFILE_CORRECTION",
        field,
        proposedValue,
        documentId,
        status: "DEMO_PREPARED",
        idempotencyKey,
        submittedAt: null,
        updatedAt: new Date().toISOString()
      };
      db.claims.push(claim);
      return claim;
    });
  }
};

export const documentRepository = {
  async saveMetadata(profileId, documentType, quality, extraction, source) {
    return transaction((db) => {
      const document = {
        id: `doc-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        profileId,
        documentType,
        quality,
        extraction,
        source,
        retainedRawFile: false,
        createdAt: new Date().toISOString()
      };
      db.documents.push(document);
      return document;
    });
  }
};

export const grievanceRepository = {
  async saveDraft(profileId, claimId, draft) {
    return transaction((db) => {
      const item = { id: `grievance-${Date.now()}`, profileId, claimId, draft, aiGenerated: true, createdAt: new Date().toISOString() };
      db.grievances.push(item);
      return item;
    });
  }
};

export const syncRepository = {
  async apply(idempotencyKey, operations) {
    return transaction((db) => {
      const duplicate = db.syncOperations.find((item) => item.idempotencyKey === idempotencyKey);
      if (duplicate) throw conflictError("This sync batch was already processed.");
      const accepted = operations.map((op) => ({
        ...op,
        status: "SYNCED",
        retryCount: 0,
        syncedAt: new Date().toISOString()
      }));
      db.syncOperations.push({ id: `sync-${Date.now()}`, idempotencyKey, operations: accepted, createdAt: new Date().toISOString() });
      return accepted;
    });
  }
};
