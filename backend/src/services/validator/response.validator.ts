import { z } from "zod";

import { CRM_DATA_SOURCES, CRM_STATUSES } from "../../types/crm";

export const CRMRecordSchema = z.object({
  full_name: z.string(),
  email: z.string(),
  phone: z.string(),
  status: z.enum(CRM_STATUSES),
  data_source: z.union([z.enum(CRM_DATA_SOURCES), z.literal("")]),
  lead_date: z.string(),
  crm_note: z.string(),
});

export const CRMResponseSchema = z.array(CRMRecordSchema);

export type CRMRecord = z.infer<typeof CRMRecordSchema>;

export function validateResponse(data: unknown): CRMRecord[] {
  return CRMResponseSchema.parse(data);
}
