import type { AIProvider, SourceRow } from "./ai-provider";
import type { CRMDataSource, CRMRecord, CRMStatus } from "../../types/crm";

const EMAIL_PATTERN = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_PATTERN = /(?:\+?\d[\d\s().-]{7,}\d)/g;

const NAME_KEYS = ["name", "full_name", "customer", "customer_name", "cust_nm", "client", "client_name", "lead", "lead_name", "contact_person"];
const COMPANY_KEYS = ["company", "company_name", "organization", "business"];
const CITY_KEYS = ["city", "location", "area"];
const STATE_KEYS = ["state", "province"];
const COUNTRY_KEYS = ["country"];
const OWNER_KEYS = ["owner", "lead_owner", "agent", "assigned_to", "sales_rep"];
const STATUS_KEYS = ["status", "stage", "lead_stage", "disposition", "call_status", "outcome", "result"];
const SOURCE_KEYS = ["source", "campaign", "campaign_name", "project", "data_source", "datasource", "origin"];
const DATE_KEYS = ["date", "created", "created_at", "created_time", "lead_date", "enquiry_date", "submitted_at"];
const POSSESSION_KEYS = ["possession", "possession_time", "timeline", "move_in"];
const DESCRIPTION_KEYS = ["description", "requirement", "requirements", "notes", "remarks", "comments", "agent_remarks"];

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function getValueByKeys(row: SourceRow, keys: string[]): string {
  const match = Object.entries(row).find(([key]) => keys.includes(normalizeKey(key)));
  return match?.[1]?.trim() ?? "";
}

function findEmails(values: string[]): string[] {
  return [...new Set(values.flatMap((value) => value.match(EMAIL_PATTERN) ?? []))];
}

function findPhones(values: string[]): string[] {
  return [
    ...new Set(
      values
        .flatMap((value) => value.match(PHONE_PATTERN) ?? [])
        .map((phone) => phone.trim())
        .filter((phone) => phone.replace(/\D/g, "").length >= 7)
    ),
  ];
}

function splitPhone(phone: string): Pick<CRMRecord, "country_code" | "mobile_without_country_code"> {
  const digits = phone.replace(/\D/g, "");

  if (phone.trim().startsWith("+") && digits.length > 10) {
    return {
      country_code: `+${digits.slice(0, digits.length - 10)}`,
      mobile_without_country_code: digits.slice(-10),
    };
  }

  if (digits.length > 10 && digits.startsWith("91")) {
    return {
      country_code: "+91",
      mobile_without_country_code: digits.slice(-10),
    };
  }

  return {
    country_code: "",
    mobile_without_country_code: digits,
  };
}

function inferStatus(row: SourceRow): CRMStatus {
  const statusText = getValueByKeys(row, STATUS_KEYS).toLowerCase();
  const allText = Object.values(row).join(" ").toLowerCase();
  const text = statusText || allText;

  if (/(deal closed|payment completed|converted|sold|onboarding started|booked|closed won|sale done)/.test(text)) {
    return "SALE_DONE";
  }

  if (/(not interested|invalid lead|invalid|wrong number|spam|irrelevant|junk|fake|do not contact)/.test(text)) {
    return "BAD_LEAD";
  }

  if (/(didn'?t answer|not reachable|busy|call not picked|no response|switched off|unreachable|did not connect)/.test(text)) {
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

  return parsed.toISOString();
}

function containsEmail(value: string): boolean {
  return /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i.test(value);
}

function containsPhone(value: string): boolean {
  const match = value.match(/(?:\+?\d[\d\s().-]{7,}\d)/);
  return Boolean(match && match[0].replace(/\D/g, "").length >= 7);
}

function buildNote(row: SourceRow, primaryEmail: string, primaryPhone: string): string {
  const notes: string[] = [];
  const extraEmails = findEmails(Object.values(row)).filter((email) => email !== primaryEmail);
  const extraPhones = findPhones(Object.values(row)).filter((phone) => phone !== primaryPhone);
  const excludedKeys = new Set([
    ...NAME_KEYS,
    ...COMPANY_KEYS,
    ...CITY_KEYS,
    ...STATE_KEYS,
    ...COUNTRY_KEYS,
    ...OWNER_KEYS,
    ...STATUS_KEYS,
    ...SOURCE_KEYS,
    ...DATE_KEYS,
    ...POSSESSION_KEYS,
    ...DESCRIPTION_KEYS,
  ]);

  if (extraEmails.length > 0) notes.push(`Additional email: ${extraEmails.join(", ")}`);
  if (extraPhones.length > 0) notes.push(`Additional phone: ${extraPhones.join(", ")}`);

  for (const key of DESCRIPTION_KEYS) {
    const value = getValueByKeys(row, [key]);
    if (value) notes.push(value);
  }

  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = normalizeKey(key);
    const trimmed = value.trim();

    if (!trimmed || excludedKeys.has(normalizedKey)) continue;
    if (trimmed === primaryEmail || trimmed === primaryPhone) continue;
    if (containsEmail(trimmed) || containsPhone(trimmed)) continue;

    notes.push(`${key}: ${trimmed}`);
  }

  return [...new Set(notes)].join(". ");
}

export class MockProvider implements AIProvider {
  readonly name = "mock";

  async transformRows(rows: SourceRow[]): Promise<CRMRecord[]> {
    return rows.flatMap((row) => {
      const values = Object.values(row);
      const email = findEmails(values)[0] ?? "";
      const phone = findPhones(values)[0] ?? "";

      if (!email && !phone) {
        return [];
      }

      const phoneParts = splitPhone(phone);

      return [
        {
          created_at: normalizeDate(getValueByKeys(row, DATE_KEYS)),
          name: getValueByKeys(row, NAME_KEYS),
          email,
          country_code: phoneParts.country_code,
          mobile_without_country_code: phoneParts.mobile_without_country_code,
          company: getValueByKeys(row, COMPANY_KEYS),
          city: getValueByKeys(row, CITY_KEYS),
          state: getValueByKeys(row, STATE_KEYS),
          country: getValueByKeys(row, COUNTRY_KEYS),
          lead_owner: getValueByKeys(row, OWNER_KEYS),
          crm_status: inferStatus(row),
          crm_note: buildNote(row, email, phone),
          data_source: inferDataSource(row),
          possession_time: getValueByKeys(row, POSSESSION_KEYS),
          description: getValueByKeys(row, DESCRIPTION_KEYS),
        },
      ];
    });
  }
}
