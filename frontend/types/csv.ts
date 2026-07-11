export interface CsvPreviewResponse {
  importId: string;
  fileName: string;
  headers: string[];
  rows: string[][];
  totalRows: number;
  totalColumns: number;
}

export type CsvPreviewState = CsvPreviewResponse;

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
  created_at: string;
  name: string;
  email: string;
  country_code: string;
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: CRMStatus;
  crm_note: string;
  data_source: string;
  possession_time: string;
  description: string;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  records: CRMRecord[];
  batchErrors: string[];
}

export type ImportJobStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export interface ImportJobSnapshot {
  jobId: string;
  importId: string;
  status: ImportJobStatus;
  totalRecords: number;
  processedRecords: number;
  totalBatches: number;
  processedBatches: number;
  progress: number;
  imported: number;
  skipped: number;
  records?: CRMRecord[];
  batchErrors?: string[];
  error?: string;
}

export interface StartImportResponse {
  jobId: string;
}

export const CSV_UPLOAD_FIELD = "file";
