"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
exports.env = {
    PORT: process.env.PORT || "5000",
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
    OPENAI_MODEL: process.env.OPENAI_MODEL || "gpt-4o-mini",
    AI_PROVIDER: process.env.AI_PROVIDER || "mock",
    AI_BATCH_SIZE: Number(process.env.AI_BATCH_SIZE || "20"),
    IMPORT_TTL_MS: Number(process.env.IMPORT_TTL_MS || String(30 * 60 * 1000)),
    NODE_ENV: process.env.NODE_ENV || "development",
};
