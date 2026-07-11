import { env } from "../../config/env";
import type { AIProvider } from "./ai-provider";
import { FutureGeminiProvider } from "./future-gemini.provider";
import { FutureOpenAIProvider } from "./future-openai.provider";
import { MockProvider } from "./mock.provider";

export function createAIProvider(): AIProvider {
  switch (env.AI_PROVIDER) {
    case "openai":
      return new FutureOpenAIProvider();
    case "gemini":
      return new FutureGeminiProvider();
    case "mock":
    default:
      return new MockProvider();
  }
}
