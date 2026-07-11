import assert from "node:assert/strict";
import test from "node:test";
import { Readable } from "node:stream";

import { env } from "../config/env";
import { processCsvUpload } from "../services/upload.service";
import {
  clearImportStoreForTests,
  getImportDataset,
} from "../services/upload-store.service";
import { MockProvider } from "../services/ai/mock.provider";
import { importLeads } from "../services/import/import.service";
import { validateResponse } from "../services/validator/response.validator";
import { CRM_DATA_SOURCES, CRM_STATUSES } from "../types/crm";

env.AI_PROVIDER = "mock";

function createCsvFile(csv: string): Express.Multer.File {
  return {
    fieldname: "file",
    originalname: "test.csv",
    encoding: "7bit",
    mimetype: "text/csv",
    size: Buffer.byteLength(csv),
    buffer: Buffer.from(csv),
    destination: "",
    filename: "",
    path: "",
    stream: Readable.from([]),
  };
}

function buildSourceRows(headers: string[], rows: string[][]): Record<string, string>[] {
  return rows.map((row) =>
    headers.reduce<Record<string, string>>((record, header, index) => {
      record[header] = row[index] ?? "";
      return record;
    }, {})
  );
}

test.afterEach(() => {
  clearImportStoreForTests();
});

test("CSV upload returns only preview rows but retains all rows in import store", () => {
  const rows = Array.from({ length: 25 }, (_, index) =>
    `Lead ${index + 1},lead${index + 1}@example.com,+91 98765432${String(index).padStart(2, "0")},Interested`
  );
  const csv = ["cust_nm,primary_mail,whatsapp_no,remarks", ...rows].join("\n");

  const preview = processCsvUpload(createCsvFile(csv));
  const stored = getImportDataset(preview.importId);

  assert.equal(preview.rows.length, 10);
  assert.equal(preview.totalRows, 25);
  assert.equal(stored?.rows.length, 25);
});

test("confirm import pipeline processes the complete stored dataset, not preview rows", async () => {
  const validRows = Array.from({ length: 22 }, (_, index) =>
    `Lead ${index + 1},lead${index + 1}@example.com,+91 98765432${String(index).padStart(2, "0")},Interested,Eden Park`
  );
  const invalidRows = [
    "No Contact 1,,,No contact,Eden Park",
    "No Contact 2,,,No contact,Eden Park",
    "No Contact 3,,,No contact,Eden Park",
  ];
  const csv = [
    "cust_nm,primary_mail,whatsapp_no,remarks,project",
    ...validRows,
    ...invalidRows,
  ].join("\n");
  const preview = processCsvUpload(createCsvFile(csv));
  const stored = getImportDataset(preview.importId);

  assert.ok(stored);

  const result = await importLeads(buildSourceRows(stored.headers, stored.rows));

  assert.equal(preview.rows.length, 10);
  assert.equal(result.imported, 22);
  assert.equal(result.skipped, 3);
  assert.equal(result.records.length, 22);
});

test("mock provider maps arbitrary headers into canonical CRM fields", async () => {
  const provider = new MockProvider();
  const result = validateResponse(await provider.transformRows([
    {
      cust_nm: "Rahul Sharma",
      primary_mail: "rahul@example.com",
      whatsapp_no: "+91 9876543210",
      remarks: "Interested, call tomorrow",
      project: "Sarjapur plot campaign",
    },
  ]));

  assert.equal(result[0]?.name, "Rahul Sharma");
  assert.equal(result[0]?.email, "rahul@example.com");
  assert.equal(result[0]?.country_code, "+91");
  assert.equal(result[0]?.mobile_without_country_code, "9876543210");
  assert.equal(result[0]?.crm_status, "GOOD_LEAD_FOLLOW_UP");
  assert.equal(result[0]?.data_source, "sarjapur_plots");
  assert.match(result[0]?.crm_note ?? "", /Interested/);
});

test("invalid records without email or phone are skipped", async () => {
  const provider = new MockProvider();
  const result = await provider.transformRows([
    {
      cust_nm: "No Contact",
      remarks: "No contact details",
    },
  ]);

  assert.deepEqual(result, []);
});

test("CRM status and data source outputs are whitelisted", async () => {
  const provider = new MockProvider();
  const result = validateResponse(await provider.transformRows([
    {
      client: "John",
      contact_mail: "john@example.com",
      lead_stage: "not interested",
      campaign: "Unknown Campaign",
    },
    {
      client: "Asha",
      contact_mail: "asha@example.com",
      lead_stage: "converted",
      campaign: "Meridian Tower",
    },
  ]));

  for (const record of result) {
    assert.ok(CRM_STATUSES.includes(record.crm_status));
    assert.ok(record.data_source === "" || CRM_DATA_SOURCES.includes(record.data_source));
  }

  assert.equal(result[0]?.crm_status, "BAD_LEAD");
  assert.equal(result[0]?.data_source, "");
  assert.equal(result[1]?.crm_status, "SALE_DONE");
  assert.equal(result[1]?.data_source, "meridian_tower");
});

test("multiple emails and phones keep primary fields and append extras to crm_note", async () => {
  const provider = new MockProvider();
  const result = validateResponse(await provider.transformRows([
    {
      customer: "Anita Rao",
      email: "anita@example.com, anita.work@example.com",
      phone: "+91 9988776655 / +91 9988776644",
      notes: "Asked for 2BHK brochure",
    },
  ]));

  assert.equal(result[0]?.email, "anita@example.com");
  assert.equal(result[0]?.country_code, "+91");
  assert.equal(result[0]?.mobile_without_country_code, "9988776655");
  assert.match(result[0]?.crm_note ?? "", /Additional email: anita.work@example.com/);
  assert.match(result[0]?.crm_note ?? "", /Additional phone: \+91 9988776644/);
});
