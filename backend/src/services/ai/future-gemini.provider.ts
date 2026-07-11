import type { AIProvider, SourceRow } from "./ai-provider";
import type { CRMRecord } from "../../types/crm";

export class FutureGeminiProvider implements AIProvider {
  async transformRows(_rows: SourceRow[]): Promise<CRMRecord[]> {
    throw new Error("Gemini provider is not configured. Use the mock provider.");
  }
}
