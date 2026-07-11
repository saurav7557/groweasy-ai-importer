import type { CRMRecord } from "../../types/crm";

export type SourceRow = Record<string, string>;

export interface AIProvider {
  readonly name: string;
  transformRows(rows: SourceRow[]): Promise<unknown>;
}
