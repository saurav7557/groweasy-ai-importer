import type { AIProvider, SourceRow } from "./ai-provider";
import type { CRMRecord } from "../../types/crm";

export class FutureOpenAIProvider implements AIProvider {
  async transformRows(_rows: SourceRow[]): Promise<CRMRecord[]> {
    throw new Error("OpenAI provider is not configured. Use the mock provider.");
  }
}
