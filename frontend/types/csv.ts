export interface CsvPreviewResponse {
  headers: string[];
  rows: string[][];
  totalRows: number;
  totalColumns: number;
}

export interface CsvPreviewState extends CsvPreviewResponse {
  fileName: string;
}

export interface ApiErrorResponse {
  error: string;
  code?: string;
}

export const CSV_UPLOAD_FIELD = "file";
