"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateContent = generateContent;
const generative_ai_1 = require("@google/generative-ai");
const env_1 = require("../../config/env");
const genAI = new generative_ai_1.GoogleGenerativeAI(env_1.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
});
async function generateContent(prompt) {
    const result = await model.generateContent(prompt);
    const response = result.response;
    return response.text();
}
