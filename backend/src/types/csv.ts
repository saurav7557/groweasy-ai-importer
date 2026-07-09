export interface CsvPreviewResponse {
  headers: string[];
  rows: string[][];
  totalRows: number;
  totalColumns: number;
}

export interface ApiErrorResponse {
  error: string;
  code?: string;
}
