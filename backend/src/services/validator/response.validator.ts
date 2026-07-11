import { z } from "zod";

import { CRM_DATA_SOURCES, CRM_STATUSES } from "../../types/crm";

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

export function validateResponse(data: unknown): CRMRecord[] {
  return CRMResponseSchema.parse(data);
}
