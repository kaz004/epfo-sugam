import os from "node:os";
import path from "node:path";

const defaultDatabaseFile = process.env.VERCEL
  ? path.join(os.tmpdir(), "epfo-sugam-db.json")
  : "work/data/epfo-sugam-db.json";

export const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4173),
  sessionSecret: process.env.SESSION_SECRET || "local-demo-session-secret",
  demoOtp: process.env.DEMO_OTP || "123456",
  aiProvider: process.env.AI_PROVIDER || "mock",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  openaiTextModel: process.env.OPENAI_TEXT_MODEL || "gpt-5-mini",
  openaiVisionModel: process.env.OPENAI_VISION_MODEL || "gpt-5-mini",
  openaiTranscriptionModel: process.env.OPENAI_TRANSCRIPTION_MODEL || "gpt-4o-mini-transcribe",
  databaseFile: path.resolve(process.env.DATABASE_FILE || defaultDatabaseFile),
  allowedOrigin: process.env.ALLOWED_ORIGIN || "http://localhost:4173",
  apiTimeoutMs: Number(process.env.API_TIMEOUT_MS || 4500),
  maxJsonBytes: 1_000_000
};
