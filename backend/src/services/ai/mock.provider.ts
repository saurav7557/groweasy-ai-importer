import type { AIProvider, SourceRow } from "./ai-provider";
import type { CRMDataSource, CRMRecord, CRMStatus } from "../../types/crm";

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_PATTERN = /(?:\+?\d[\d\s().-]{7,}\d)/g;

const NAME_KEYS = ["name", "full_name", "customer", "customer_name", "client", "lead_name"];
const STATUS_KEYS = ["status", "stage", "disposition", "call_status", "outcome", "result"];
const SOURCE_KEYS = ["source", "campaign", "project", "data_source", "datasource", "origin"];
const DATE_KEYS = ["date", "lead_date", "created", "created_at", "enquiry_date", "submitted_at"];

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function getValueByKeys(row: SourceRow, keys: string[]): string {
  const entries = Object.entries(row);
  const match = entries.find(([key]) => keys.includes(normalizeKey(key)));
  return match?.[1]?.trim() ?? "";
}

function findEmails(values: string[]): string[] {
  return values.flatMap((value) => value.match(EMAIL_PATTERN) ?? []);
}

function findPhones(values: string[]): string[] {
  return values
    .flatMap((value) => value.match(PHONE_PATTERN) ?? [])
    .map((phone) => phone.trim())
    .filter((phone) => phone.replace(/\D/g, "").length >= 10);
}

function containsEmail(value: string): boolean {
  return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value);
}

function containsPhone(value: string): boolean {
  const match = value.match(/(?:\+?\d[\d\s().-]{7,}\d)/);
  return Boolean(match && match[0].replace(/\D/g, "").length >= 10);
}

function inferStatus(row: SourceRow): CRMStatus {
  const statusText = getValueByKeys(row, STATUS_KEYS).toLowerCase();
  const allText = Object.values(row).join(" ").toLowerCase();
  const text = statusText || allText;

  if (/(sold|booked|converted|closed won|payment done|deal done|sale completed|registration complete)/.test(text)) {
    return "SALE_DONE";
  }

  if (/(invalid|duplicate|wrong number|not interested|spam|junk|fake|broker|vendor|do not contact)/.test(text)) {
    return "BAD_LEAD";
  }

  if (/(not reachable|no answer|not picked|switched off|busy|unreachable|did not connect|disconnect)/.test(text)) {
    return "DID_NOT_CONNECT";
  }

  return "GOOD_LEAD_FOLLOW_UP";
}

function inferDataSource(row: SourceRow): CRMDataSource | "" {
  const sourceText = getValueByKeys(row, SOURCE_KEYS).toLowerCase();

  if (/(leads on demand|leadsondemand|\blod\b)/.test(sourceText)) return "leads_on_demand";
  if (/(meridian tower|meridian)/.test(sourceText)) return "meridian_tower";
  if (/(eden park|eden)/.test(sourceText)) return "eden_park";
  if (/(varah swamy|varaha swamy|varahaswamy)/.test(sourceText)) return "varah_swamy";
  if (/(sarjapur plots?|sarjapur land)/.test(sourceText)) return "sarjapur_plots";

  return "";
}

function normalizeDate(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return "";

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return "";

  return parsed.toISOString().slice(0, 10);
}

function buildNote(row: SourceRow, primaryEmail: string, primaryPhone: string): string {
  const notes: string[] = [];
  const extraEmails = findEmails(Object.values(row)).filter((email) => email !== primaryEmail);
  const extraPhones = findPhones(Object.values(row)).filter((phone) => phone !== primaryPhone);

  if (extraEmails.length > 0) notes.push(`Extra emails: ${extraEmails.join(", ")}`);
  if (extraPhones.length > 0) notes.push(`Extra phones: ${extraPhones.join(", ")}`);

  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = normalizeKey(key);
    const trimmed = value.trim();

    if (!trimmed || trimmed === primaryEmail || trimmed === primaryPhone) continue;
    if ([...NAME_KEYS, ...STATUS_KEYS, ...SOURCE_KEYS, ...DATE_KEYS].includes(normalizedKey)) continue;
    if (containsEmail(trimmed) || containsPhone(trimmed)) continue;

    notes.push(`${key}: ${trimmed}`);
  }

  notes.push("Generated using mock AI provider");
  return notes.join(". ");
}

export class MockProvider implements AIProvider {
  async transformRows(rows: SourceRow[]): Promise<CRMRecord[]> {
    return rows.flatMap((row) => {
      const values = Object.values(row);
      const email = findEmails(values)[0] ?? "";
      const phone = findPhones(values)[0] ?? "";

      if (!email && !phone) {
        return [];
      }

      const leadDate = normalizeDate(getValueByKeys(row, DATE_KEYS));

      return [
        {
          full_name: getValueByKeys(row, NAME_KEYS),
          email,
          phone,
          status: inferStatus(row),
          data_source: inferDataSource(row),
          lead_date: leadDate,
          crm_note: buildNote(row, email, phone),
        },
      ];
    });
  }
}
