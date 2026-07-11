import type { CRMRecord } from "../../types/crm";

export function mapCRMRecord(record: CRMRecord): CRMRecord {
  return {
    created_at: record.created_at.trim(),
    name: record.name.trim(),
    email: record.email.trim(),
    country_code: record.country_code.trim(),
    mobile_without_country_code: record.mobile_without_country_code
      .replace(/\D/g, "")
      .trim(),
    company: record.company.trim(),
    city: record.city.trim(),
    state: record.state.trim(),
    country: record.country.trim(),
    lead_owner: record.lead_owner.trim(),
    crm_status: record.crm_status,
    crm_note: record.crm_note.trim(),
    data_source: record.data_source,
    possession_time: record.possession_time.trim(),
    description: record.description.trim(),
  };
}
