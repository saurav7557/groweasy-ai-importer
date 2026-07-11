import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: process.env.PORT || "5000",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  OPENAI_MODEL: process.env.OPENAI_MODEL || "gpt-4o-mini",
  GROQ_API_KEY: process.env.GROQ_API_KEY || "",
  GROQ_MODEL: process.env.GROQ_MODEL || "llama-3.3-70b-versatile",
  AI_PROVIDER: process.env.AI_PROVIDER || "mock",
  AI_BATCH_SIZE: Number(process.env.AI_BATCH_SIZE || "20"),
  IMPORT_TTL_MS: Number(process.env.IMPORT_TTL_MS || String(30 * 60 * 1000)),
  IMPORT_JOB_TTL_MS: Number(
    process.env.IMPORT_JOB_TTL_MS || String(30 * 60 * 1000)
  ),
  NODE_ENV: process.env.NODE_ENV || "development",
};
