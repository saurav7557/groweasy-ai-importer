import OpenAI from "openai";

import { env } from "../../config/env";
import { buildExtractionPrompt } from "../../prompts/crm-extraction.prompt";
import { AppError, ErrorCodes } from "../../utils/errors";
import type { AIProvider, SourceRow } from "./ai-provider";
import { parseJsonResponse } from "./json-parser";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";

  private readonly client: OpenAI;

  constructor() {
    if (!env.OPENAI_API_KEY) {
      throw new AppError(
        "OPENAI_API_KEY is required when AI_PROVIDER=openai.",
        500,
        ErrorCodes.INVALID_AI_PROVIDER
      );
    }

    this.client = new OpenAI({
      apiKey: env.OPENAI_API_KEY,
    });
  }

  async transformRows(rows: SourceRow[]): Promise<unknown> {
    const response = await this.client.responses.create({
      model: env.OPENAI_MODEL,
      input: buildExtractionPrompt(rows),
    });

    return parseJsonResponse(response.output_text);
  }
}
