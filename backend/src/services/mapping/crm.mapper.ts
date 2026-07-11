import type { CRMRecord } from "../../types/crm";

export function mapCRMRecord(record: CRMRecord): CRMRecord {
  return {
    full_name: record.full_name.trim(),
    email: record.email.trim(),
    phone: record.phone.trim(),
    status: record.status,
    data_source: record.data_source,
    lead_date: record.lead_date.trim(),
    crm_note: record.crm_note.trim(),
  };
}
