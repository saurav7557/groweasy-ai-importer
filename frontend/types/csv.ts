export interface CsvPreviewResponse {
  headers: string[];
  rows: string[][];
  totalRows: number;
  totalColumns: number;
}

export interface CsvPreviewState extends CsvPreviewResponse {
  fileName: string;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  errors: string[];
}

export type CRMStatus =
  | "GOOD_LEAD_FOLLOW_UP"
  | "DID_NOT_CONNECT"
  | "BAD_LEAD"
  | "SALE_DONE";

export interface CRMRecord {
  full_name: string;
  email: string;
  phone: string;
  status: CRMStatus;
  data_source: string;
  lead_date: string;
  crm_note: string;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  records: CRMRecord[];
}

export const CSV_UPLOAD_FIELD = "file";
