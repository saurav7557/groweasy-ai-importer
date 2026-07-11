import type { CRMRecord } from "../../types/crm";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function hasValidEmail(record: CRMRecord): boolean {
  return record.email === "" || EMAIL_PATTERN.test(record.email);
}

export function hasUsablePhone(record: CRMRecord): boolean {
  return record.mobile_without_country_code.replace(/\D/g, "").length >= 7;
}

export function hasValidCreatedAt(record: CRMRecord): boolean {
  return record.created_at === "" || !Number.isNaN(new Date(record.created_at).getTime());
}

export function isImportableRecord(record: CRMRecord): boolean {
  return (record.email !== "" && hasValidEmail(record)) || hasUsablePhone(record);
}
