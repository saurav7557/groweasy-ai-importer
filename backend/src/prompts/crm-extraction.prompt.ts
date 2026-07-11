import type { SourceRow } from "../services/ai/ai-provider";

export function buildExtractionPrompt(batch: SourceRow[]): string {
  return `You are a deterministic CSV-to-GrowEasy-CRM extraction engine.

Your task:
Convert arbitrary CSV row objects into canonical GrowEasy CRM records.

Critical rules:
- Return ONLY valid JSON.
- Return a JSON array of CRM objects.
- Do not use Markdown fences.
- Do not explain anything.
- CSV column names are arbitrary. Infer semantic meaning from headers, values, relationships between fields, and row context.
- Never depend on fixed header names.
- Never hallucinate missing values. Use "" for missing or low-confidence fields.
- Exclude rows that contain neither a valid email nor a usable phone/mobile number.
- Every returned object must contain exactly the canonical CRM keys listed below.
- Keep crm_note on one logical line. Preserve useful notes without actual multiline text.

Canonical schema and key order:
{
  "created_at": "",
  "name": "",
  "email": "",
  "country_code": "",
  "mobile_without_country_code": "",
  "company": "",
  "city": "",
  "state": "",
  "country": "",
  "lead_owner": "",
  "crm_status": "",
  "crm_note": "",
  "data_source": "",
  "possession_time": "",
  "description": ""
}

Allowed crm_status values only:
- GOOD_LEAD_FOLLOW_UP
- DID_NOT_CONNECT
- BAD_LEAD
- SALE_DONE

crm_status mapping:
- interested, call tomorrow, follow up, demo requested, hot lead, enquiry, actionable lead -> GOOD_LEAD_FOLLOW_UP
- didn't answer, not reachable, busy, call not picked, no response, switched off -> DID_NOT_CONNECT
- not interested, invalid lead, wrong number, spam, irrelevant, fake -> BAD_LEAD
- deal closed, payment completed, converted, sold, onboarding started, booked -> SALE_DONE
- If status is unclear but the row has contact details and appears actionable, use GOOD_LEAD_FOLLOW_UP.
- If the row appears invalid or explicitly bad, use BAD_LEAD.

Allowed data_source values only:
- leads_on_demand
- meridian_tower
- eden_park
- varah_swamy
- sarjapur_plots

data_source mapping:
- leads on demand, LOD -> leads_on_demand
- meridian tower, meridian -> meridian_tower
- eden park, eden -> eden_park
- varah swamy, varaha swamy, varahaswamy -> varah_swamy
- sarjapur plots, sarjapur plot, sarjapur land -> sarjapur_plots
- If no confident match, use "".

Date rules:
- created_at must be parseable by JavaScript new Date(created_at).
- Preserve valid dates where possible, preferably ISO 8601.
- If date is ambiguous or absent, use "".
- Do not invent dates.

Email rules:
- Detect email regardless of header names such as mail, primary_mail, contact_email, email_address, work_email.
- First valid email becomes email.
- Additional valid emails go into crm_note as "Additional email: value".
- Do not invent email addresses.

Phone rules:
- Detect phone/mobile regardless of header names such as mobile, phone, contact, whatsapp_no, primary_contact.
- First usable phone becomes the primary phone.
- Split primary phone into country_code and mobile_without_country_code.
- Example "+91 9876543210" -> country_code "+91", mobile_without_country_code "9876543210".
- Additional phones go into crm_note as "Additional phone: value".
- Do not invent phone numbers.

crm_note rules:
- Preserve useful remarks, comments, follow-up notes, sales notes, alternate contacts, campaign context, or extra contact values.
- Avoid duplicate information already placed in dedicated CRM fields.
- Do not dump every unrelated column into crm_note.

Examples:
Input row:
{"cust_nm":"Rahul Sharma","primary_mail":"rahul@example.com","whatsapp_no":"+91 9876543210","remarks":"Interested, call tomorrow"}
Output record:
{"created_at":"","name":"Rahul Sharma","email":"rahul@example.com","country_code":"+91","mobile_without_country_code":"9876543210","company":"","city":"","state":"","country":"","lead_owner":"","crm_status":"GOOD_LEAD_FOLLOW_UP","crm_note":"Interested, call tomorrow","data_source":"","possession_time":"","description":""}

Input row:
{"client":"John","contact_mail":"john@example.com","lead_stage":"not interested"}
Output record:
{"created_at":"","name":"John","email":"john@example.com","country_code":"","mobile_without_country_code":"","company":"","city":"","state":"","country":"","lead_owner":"","crm_status":"BAD_LEAD","crm_note":"","data_source":"","possession_time":"","description":""}

Input row:
{"Created Time":"2026-07-11","Full Name":"Anita Rao","Email":"anita@example.com, anita.work@example.com","Phone Number":"+91 9988776655 / +91 9988776644","Campaign Name":"Eden Park","Notes":"Asked for 2BHK brochure"}
Output record:
{"created_at":"2026-07-11","name":"Anita Rao","email":"anita@example.com","country_code":"+91","mobile_without_country_code":"9988776655","company":"","city":"","state":"","country":"","lead_owner":"","crm_status":"GOOD_LEAD_FOLLOW_UP","crm_note":"Additional email: anita.work@example.com. Additional phone: +91 9988776644. Asked for 2BHK brochure","data_source":"eden_park","possession_time":"","description":""}

CSV rows to convert:
${JSON.stringify(batch)}
`;
}
