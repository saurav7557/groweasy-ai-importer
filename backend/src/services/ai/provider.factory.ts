import { env } from "../../config/env";
import { AppError, ErrorCodes } from "../../utils/errors";
import type { AIProvider } from "./ai-provider";
import { GroqProvider } from "./groq.provider";
import { MockProvider } from "./mock.provider";
import { OpenAIProvider } from "./openai.provider";

export function createAIProvider(): AIProvider {
  switch (env.AI_PROVIDER) {
    case "openai":
      return new OpenAIProvider();
    case "groq":
      return new GroqProvider();
    case "mock":
      return new MockProvider();
    default:
      throw new AppError(
        `Unsupported AI_PROVIDER "${env.AI_PROVIDER}". Use "mock", "openai", or "groq".`,
        500,
        ErrorCodes.INVALID_AI_PROVIDER
      );
  }
}
