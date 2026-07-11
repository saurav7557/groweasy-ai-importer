import { z } from "zod";

import {
  CRM_DATA_SOURCES,
  CRM_STATUSES,
  type CRMDataSource,
  type CRMStatus,
} from "../../types/crm";

export const CRMRecordSchema = z.object({
  created_at: z.string(),
  name: z.string(),
  email: z.string(),
  country_code: z.string(),
  mobile_without_country_code: z.string(),
  company: z.string(),
  city: z.string(),
  state: z.string(),
  country: z.string(),
  lead_owner: z.string(),
  crm_status: z.enum(CRM_STATUSES),
  crm_note: z.string(),
  data_source: z.union([z.enum(CRM_DATA_SOURCES), z.literal("")]),
  possession_time: z.string(),
  description: z.string(),
}).strict();

export const CRMResponseSchema = z.array(CRMRecordSchema);

export type CRMRecord = z.infer<typeof CRMRecordSchema>;

export interface CRMValidationIssue {
  index: number;
  message: string;
}

export interface CRMValidationResult {
  records: CRMRecord[];
  issues: CRMValidationIssue[];
}

function normalizeEnumText(value: unknown): string {
  return typeof value === "string"
    ? value.trim().toLowerCase().replace(/[\s-]+/g, "_")
    : "";
}

export function normalizeDataSource(value: unknown): CRMDataSource | "" {
  const normalized = normalizeEnumText(value);

  if (CRM_DATA_SOURCES.includes(normalized as CRMDataSource)) {
    return normalized as CRMDataSource;
  }

  switch (normalized) {
    case "leads_on_demand":
    case "meridian_tower":
    case "eden_park":
    case "varah_swamy":
    case "sarjapur_plots":
      return normalized;
    default:
      return "";
  }
}

export function normalizeCrmStatus(value: unknown): CRMStatus {
  const normalized = normalizeEnumText(value);
  const upper = typeof value === "string" ? value.trim().toUpperCase() : "";

  if (CRM_STATUSES.includes(upper as CRMStatus)) {
    return upper as CRMStatus;
  }

  switch (normalized) {
    case "good_lead_follow_up":
    case "follow_up":
      return "GOOD_LEAD_FOLLOW_UP";
    case "did_not_connect":
    case "no_answer":
    case "unreachable":
      return "DID_NOT_CONNECT";
    case "bad_lead":
    case "not_interested":
    case "rejected":
      return "BAD_LEAD";
    case "sale_done":
    case "deal_closed":
    case "converted":
    case "payment_completed":
      return "SALE_DONE";
    default:
      return "GOOD_LEAD_FOLLOW_UP";
  }
}

function normalizeRecordEnums(data: unknown): unknown {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return data;
  }

  return {
    ...data,
    crm_status: normalizeCrmStatus((data as { crm_status?: unknown }).crm_status),
    data_source: normalizeDataSource(
      (data as { data_source?: unknown }).data_source
    ),
  };
}

function formatZodIssue(issue: z.core.$ZodIssue): string {
  const path = issue.path.length > 0 ? issue.path.join(".") : "record";
  return `${path}: ${issue.message}`;
}

export function validateResponse(data: unknown): CRMRecord[] {
  return validateResponseRecords(data).records;
}

export function validateResponseRecords(data: unknown): CRMValidationResult {
  if (!Array.isArray(data)) {
    throw new Error("AI provider response must be a JSON array.");
  }

  const records: CRMRecord[] = [];
  const issues: CRMValidationIssue[] = [];

  for (const [index, rawRecord] of data.entries()) {
    const parsed = CRMRecordSchema.safeParse(normalizeRecordEnums(rawRecord));

    if (parsed.success) {
      records.push(parsed.data);
    } else {
      issues.push({
        index,
        message: parsed.error.issues.map(formatZodIssue).join("; "),
      });
    }
  }

  return {
    records,
    issues,
  };
}
