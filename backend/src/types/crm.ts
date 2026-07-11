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
  full_name: string;
  email: string;
  phone: string;
  status: CRMStatus;
  data_source: CRMDataSource | "";
  lead_date: string;
  crm_note: string;
}

export interface ImportRequestBody {
  headers: string[];
  rows: string[][];
}

export interface ImportResult {
  imported: number;
  skipped: number;
  records: CRMRecord[];
}
