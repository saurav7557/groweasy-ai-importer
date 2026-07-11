export const CRM_STATUSES = [
  "GOOD_LEAD_FOLLOW_UP",
  "DID_NOT_CONNECT",
  "BAD_LEAD",
  "SALE_DONE",
] as const;

export const CRM_DATA_SOURCES = [
  "leads_on_demand",
  "meridian_tower",
  "eden_park",
  "varah_swamy",
  "sarjapur_plots",
] as const;

export type CRMStatus = (typeof CRM_STATUSES)[number];
export type CRMDataSource = (typeof CRM_DATA_SOURCES)[number];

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
  data_source: CRMDataSource | "";
  possession_time: string;
  description: string;
}

export interface ImportRequestBody {
  importId: string;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  records: CRMRecord[];
  batchErrors: string[];
}

export type ImportJobStatus = "pending" | "processing" | "completed" | "failed";

export interface ImportProgress {
  processedRecords: number;
  totalRecords: number;
  processedBatches: number;
  totalBatches: number;
  imported: number;
  skipped: number;
  progress: number;
}

export interface ImportJobSnapshot extends ImportProgress {
  jobId: string;
  importId: string;
  status: ImportJobStatus;
  records?: CRMRecord[];
  batchErrors?: string[];
  error?: string;
}

export interface StartImportResult {
  jobId: string;
}
