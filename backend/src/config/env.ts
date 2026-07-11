import dotenv from "dotenv";

dotenv.config();

export const env = {
  PORT: process.env.PORT || "5000",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  AI_PROVIDER: process.env.AI_PROVIDER || "mock",
  NODE_ENV: process.env.NODE_ENV || "development",
};
