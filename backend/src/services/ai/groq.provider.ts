import OpenAI from "openai";

import { env } from "../../config/env";
import { buildExtractionPrompt } from "../../prompts/crm-extraction.prompt";
import { AppError, ErrorCodes } from "../../utils/errors";
import type { AIProvider, SourceRow } from "./ai-provider";
import { parseJsonResponse } from "./json-parser";

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";

export class GroqProvider implements AIProvider {
  readonly name = "groq";

  private readonly client: OpenAI;

  constructor() {
    if (!env.GROQ_API_KEY) {
      throw new AppError(
        "GROQ_API_KEY is required when AI_PROVIDER=groq.",
        500,
        ErrorCodes.INVALID_AI_PROVIDER
      );
    }

    this.client = new OpenAI({
      apiKey: env.GROQ_API_KEY,
      baseURL: GROQ_BASE_URL,
    });
  }

  async transformRows(rows: SourceRow[]): Promise<unknown> {
    const response = await this.client.chat.completions.create({
      model: env.GROQ_MODEL,
      messages: [
        {
          role: "user",
          content: buildExtractionPrompt(rows),
        },
      ],
      temperature: 0,
    });
    const content = response.choices[0]?.message.content;

    if (!content) {
      throw new Error("Groq returned an empty response.");
    }

    return parseJsonResponse(content);
  }
}
