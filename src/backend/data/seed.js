import crypto from "node:crypto";

export function hashOtp(otp) {
  return crypto.createHash("sha256").update(`epfo-sugam-demo:${otp}`).digest("hex");
}

export function seedData({ demoOtp = "123456" } = {}) {
  const now = new Date("2026-08-28T00:00:00.000Z").toISOString();
  return {
    meta: { version: 1, seededAt: now },
    users: [
      {
        id: "demo-operator",
        displayName: "Demo Operator",
        uan: "100987654321",
        otpHash: hashOtp(demoOtp),
        profileIds: ["profile-rajesh", "profile-sunita", "profile-amit"]
      }
    ],
    profiles: [
      {
        id: "profile-rajesh",
        uan: "100987654321",
        name: "Rajesh Kumar",
        dob: "1985-05-12",
        gender: "MALE",
        status: "ACTIVE",
        preferredLanguage: "hi",
        balance: 45000,
        identityRecordId: "identity-rajesh",
        alerts: ["POSSIBLE_NAME_MISMATCH"],
        memberIds: ["member-rajesh-1"]
      },
      {
        id: "profile-sunita",
        uan: "100987654322",
        name: "Sunita Sharma",
        dob: "1972-11-04",
        gender: "FEMALE",
        status: "ACTIVE",
        preferredLanguage: "en",
        balance: 78500,
        identityRecordId: "identity-sunita",
        alerts: ["CLAIM_PENDING_LONG"],
        memberIds: ["member-sunita-1"]
      },
      {
        id: "profile-amit",
        uan: "100987654323",
        name: "Amit Patel",
        dob: "1991-02-21",
        gender: "MALE",
        status: "ACTIVE",
        preferredLanguage: "en",
        balance: 113200,
        identityRecordId: "identity-amit",
        alerts: ["MULTIPLE_MEMBER_IDS"],
        memberIds: ["member-amit-1", "member-amit-2", "member-amit-3"]
      }
    ],
    identities: [
      { id: "identity-rajesh", fullName: "Rajesh Kumar Sharma", dob: "1985-05-12", gender: "MALE", source: "Mock identity document" },
      { id: "identity-sunita", fullName: "Sunita Sharma", dob: "1972-11-04", gender: "FEMALE", source: "Mock identity document" },
      { id: "identity-amit", fullName: "Amit Patel", dob: "1991-02-21", gender: "MALE", source: "Mock identity document" }
    ],
    members: [
      { id: "member-rajesh-1", profileId: "profile-rajesh", memberId: "DLCPM000123400000001", employer: "ABC Manufacturing", status: "ACTIVE", balance: 45000, joinedOn: "2018-03-01" },
      { id: "member-sunita-1", profileId: "profile-sunita", memberId: "MHBAN000771100000044", employer: "Care Services Cooperative", status: "ACTIVE", balance: 78500, joinedOn: "2011-07-18" },
      { id: "member-amit-1", profileId: "profile-amit", memberId: "GJAHD000222200000101", employer: "Textile Works Pvt Ltd", status: "INACTIVE", balance: 18400, joinedOn: "2014-06-09" },
      { id: "member-amit-2", profileId: "profile-amit", memberId: "GJAHD000222200000202", employer: "Metro Components", status: "INACTIVE", balance: 29700, joinedOn: "2017-01-13" },
      { id: "member-amit-3", profileId: "profile-amit", memberId: "GJAHD000222200000303", employer: "Narmada Logistics", status: "ACTIVE", balance: 65100, joinedOn: "2020-10-02" }
    ],
    claims: [
      { id: "claim-sunita-1", profileId: "profile-sunita", type: "MEDICAL_ADVANCE", status: "PENDING_EMPLOYER", submittedAt: "2026-07-01T10:00:00.000Z", updatedAt: "2026-07-01T10:00:00.000Z" },
      { id: "claim-rajesh-1", profileId: "profile-rajesh", type: "PROFILE_CORRECTION", status: "DRAFT", submittedAt: null, updatedAt: now }
    ],
    documents: [],
    workflowSessions: [],
    grievances: [],
    syncOperations: []
  };
}
