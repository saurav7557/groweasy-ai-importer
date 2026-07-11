export interface CsvPreviewResponse {
  importId: string;
  fileName: string;
  headers: string[];
  rows: string[][];
  totalRows: number;
  totalColumns: number;
}

export interface CsvParseResult {
  headers: string[];
  previewRows: string[][];
  allRows: string[][];
  totalRows: number;
  totalColumns: number;
}
