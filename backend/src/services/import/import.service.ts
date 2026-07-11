import { createAIProvider } from "../ai/provider.factory";
import { mapCRMRecord } from "../mapping/crm.mapper";
import type { CRMRecord } from "../../types/crm";

export async function importLeads(
  rows: Record<string, string>[]
): Promise<CRMRecord[]> {
  const provider = createAIProvider();
  const records = await provider.transformRows(rows);
  return records.map(mapCRMRecord);
}
