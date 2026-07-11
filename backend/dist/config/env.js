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
    AI_PROVIDER: process.env.AI_PROVIDER || "mock",
    NODE_ENV: process.env.NODE_ENV || "development",
};
