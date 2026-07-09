import { GoogleGenerativeAI } from "@google/generative-ai";
import { env } from "../../config/env";

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

export async function generateContent(prompt: string): Promise<string> {
  const result = await model.generateContent(prompt);

  const response = result.response;

  return response.text();
}