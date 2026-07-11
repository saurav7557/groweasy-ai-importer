import type { CRMRecord } from "../../types/crm";

export type SourceRow = Record<string, string>;

export interface AIProvider {
  transformRows(rows: SourceRow[]): Promise<CRMRecord[]>;
}
