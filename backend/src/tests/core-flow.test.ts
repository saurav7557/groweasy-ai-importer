import assert from "node:assert/strict";
import { Server } from "node:http";
import test from "node:test";
import { Readable } from "node:stream";

import { createApp } from "../app";
import { env } from "../config/env";
import { processCsvUpload } from "../services/upload.service";
import { clearImportJobStoreForTests } from "../services/import-job-store.service";
import {
  clearImportStoreForTests,
  getImportDataset,
} from "../services/upload-store.service";
import { createAIProvider } from "../services/ai/provider.factory";
import { MockProvider } from "../services/ai/mock.provider";
import { importLeads } from "../services/import/import.service";
import {
  normalizeCrmStatus,
  normalizeDataSource,
  validateResponse,
} from "../services/validator/response.validator";
import { CRM_DATA_SOURCES, CRM_STATUSES, type CRMRecord } from "../types/crm";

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

function buildCrmRecord(overrides: Partial<CRMRecord> = {}): CRMRecord {
  return {
    created_at: "",
    name: "Lead",
    email: "lead@example.com",
    country_code: "+91",
    mobile_without_country_code: "9876543210",
    company: "",
    city: "",
    state: "",
    country: "",
    lead_owner: "",
    crm_status: "GOOD_LEAD_FOLLOW_UP",
    crm_note: "",
    data_source: "",
    possession_time: "",
    description: "",
    ...overrides,
  };
}

test.afterEach(() => {
  clearImportStoreForTests();
  clearImportJobStoreForTests();
  env.AI_PROVIDER = "mock";
  env.AI_BATCH_SIZE = 20;
  env.GROQ_API_KEY = "";
  env.GROQ_MODEL = "llama-3.3-70b-versatile";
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

test("CSV upload preserves arbitrary headers and rejects empty CSV files", () => {
  const preview = processCsvUpload(createCsvFile([
    "Strange Name,Best Email,WhatsApp Number,Custom Campaign",
    "Asha,asha@example.com,+91 9876543210,Eden",
  ].join("\n")));

  assert.deepEqual(preview.headers, [
    "Strange Name",
    "Best Email",
    "WhatsApp Number",
    "Custom Campaign",
  ]);

  assert.throws(
    () => processCsvUpload(createCsvFile("   \n")),
    /CSV file is empty/
  );

  assert.throws(
    () => processCsvUpload(createCsvFile('name,email\n"Broken,broken@example.com')),
    /Quoted field unterminated|parse/i
  );
});

test("incremental CSV parsing processes rows larger than one parser chunk", () => {
  const rows = Array.from({ length: 1800 }, (_, index) => {
    const note = `Interested in large apartment ${index + 1} `.repeat(4);
    return `Lead ${index + 1},lead${index + 1}@example.com,+91 98765${String(index).padStart(5, "0")},${note}`;
  });
  const preview = processCsvUpload(createCsvFile([
    "cust_nm,primary_mail,whatsapp_no,remarks",
    ...rows,
  ].join("\n")));
  const stored = getImportDataset(preview.importId);

  assert.equal(preview.rows.length, 10);
  assert.equal(preview.totalRows, 1800);
  assert.equal(stored?.rows.length, 1800);
  assert.equal(stored?.rows[0]?.[0], "Lead 1");
  assert.equal(stored?.rows[1799]?.[0], "Lead 1800");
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

test("data_source values normalize before strict CRM validation", () => {
  assert.equal(normalizeDataSource("Meridian Tower"), "meridian_tower");
  assert.equal(normalizeDataSource("meridian-tower"), "meridian_tower");
  assert.equal(normalizeDataSource("Facebook Campaign"), "");
  assert.equal(normalizeDataSource("Google Ads"), "");

  for (const source of CRM_DATA_SOURCES) {
    assert.equal(normalizeDataSource(source), source);
  }
});

test("crm_status formatting differences normalize before strict CRM validation", () => {
  assert.equal(normalizeCrmStatus("good lead follow up"), "GOOD_LEAD_FOLLOW_UP");
  assert.equal(normalizeCrmStatus("GOOD LEAD FOLLOW UP"), "GOOD_LEAD_FOLLOW_UP");
  assert.equal(normalizeCrmStatus("follow up"), "GOOD_LEAD_FOLLOW_UP");
  assert.equal(normalizeCrmStatus("did not connect"), "DID_NOT_CONNECT");
  assert.equal(normalizeCrmStatus("no answer"), "DID_NOT_CONNECT");
  assert.equal(normalizeCrmStatus("unreachable"), "DID_NOT_CONNECT");
  assert.equal(normalizeCrmStatus("bad lead"), "BAD_LEAD");
  assert.equal(normalizeCrmStatus("not interested"), "BAD_LEAD");
  assert.equal(normalizeCrmStatus("rejected"), "BAD_LEAD");
  assert.equal(normalizeCrmStatus("sale done"), "SALE_DONE");
  assert.equal(normalizeCrmStatus("deal closed"), "SALE_DONE");
  assert.equal(normalizeCrmStatus("converted"), "SALE_DONE");
  assert.equal(normalizeCrmStatus("payment completed"), "SALE_DONE");
});

test("individual malformed AI records do not discard valid records in same batch", async () => {
  env.AI_BATCH_SIZE = 20;
  const originalTransformRows = MockProvider.prototype.transformRows;
  let calls = 0;

  MockProvider.prototype.transformRows = async () => {
    calls += 1;
    return [
      ...Array.from({ length: 19 }, (_, index) =>
        buildCrmRecord({
          name: `Lead ${index + 1}`,
          email: `lead${index + 1}@example.com`,
          data_source: "Meridian Tower" as CRMRecord["data_source"],
        })
      ),
      {
        name: "Invalid structural record",
        email: "invalid@example.com",
        crm_status: "GOOD_LEAD_FOLLOW_UP",
        data_source: "Facebook Campaign",
      },
    ] as CRMRecord[];
  };

  try {
    const result = await importLeads(
      Array.from({ length: 20 }, (_, index) => ({
        cust_nm: `Lead ${index + 1}`,
        primary_mail: `lead${index + 1}@example.com`,
      }))
    );

    assert.equal(calls, 1);
    assert.equal(result.imported, 19);
    assert.equal(result.skipped, 1);
    assert.equal(result.records[0]?.data_source, "meridian_tower");
    assert.equal(result.batchErrors.length, 1);
    assert.match(result.batchErrors[0] ?? "", /record 20 rejected/);
  } finally {
    MockProvider.prototype.transformRows = originalTransformRows;
  }
});

test("permanently invalid individual records are skipped without retrying the batch", async () => {
  env.AI_BATCH_SIZE = 2;
  const originalTransformRows = MockProvider.prototype.transformRows;
  let calls = 0;

  MockProvider.prototype.transformRows = async () => {
    calls += 1;
    return [
      buildCrmRecord({
        email: "valid@example.com",
        crm_status: "converted" as CRMRecord["crm_status"],
        data_source: "Google Ads" as CRMRecord["data_source"],
      }),
      {
        email: "missing-required-fields@example.com",
        crm_status: "bad lead",
        data_source: "Facebook Campaign",
      },
    ] as CRMRecord[];
  };

  try {
    const result = await importLeads([
      {
        primary_mail: "valid@example.com",
      },
      {
        primary_mail: "missing-required-fields@example.com",
      },
    ]);

    assert.equal(calls, 1);
    assert.equal(result.imported, 1);
    assert.equal(result.skipped, 1);
    assert.equal(result.records[0]?.crm_status, "SALE_DONE");
    assert.equal(result.records[0]?.data_source, "");
    assert.equal(result.batchErrors.length, 1);
  } finally {
    MockProvider.prototype.transformRows = originalTransformRows;
  }
});

test("provider factory selects Groq provider when AI_PROVIDER is groq", () => {
  env.AI_PROVIDER = "groq";
  env.GROQ_API_KEY = "test-groq-key";

  const provider = createAIProvider();

  assert.equal(provider.name, "groq");
});

test("provider factory fails fast when Groq API key is missing", () => {
  env.AI_PROVIDER = "groq";
  env.GROQ_API_KEY = "";

  assert.throws(
    () => createAIProvider(),
    /GROQ_API_KEY is required when AI_PROVIDER=groq/
  );
});

async function startTestServer(): Promise<{
  server: Server;
  baseUrl: string;
}> {
  const app = createApp();
  const server = app.listen(0);

  await new Promise<void>((resolve) => {
    server.once("listening", resolve);
  });

  const address = server.address();

  if (!address || typeof address === "string") {
    throw new Error("Unable to start test server.");
  }

  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`,
  };
}

async function closeTestServer(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
}

async function waitForCompletedJob(baseUrl: string, jobId: string) {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const response = await fetch(`${baseUrl}/api/import/${jobId}/status`);
    const payload = await response.json();

    if (payload.data?.status === "completed") {
      return payload.data;
    }

    await new Promise((resolve) => setTimeout(resolve, 25));
  }

  throw new Error("Import job did not complete in time.");
}

test("POST /api/import returns 202 with a jobId and status endpoint completes with full dataset", async () => {
  env.AI_BATCH_SIZE = 5;

  const rows = Array.from({ length: 25 }, (_, index) =>
    `Lead ${index + 1},lead${index + 1}@example.com,+91 98765432${String(index).padStart(2, "0")},Interested,Eden Park`
  );
  const preview = processCsvUpload(createCsvFile([
    "cust_nm,primary_mail,whatsapp_no,remarks,project",
    ...rows,
  ].join("\n")));
  const { server, baseUrl } = await startTestServer();

  try {
    const response = await fetch(`${baseUrl}/api/import`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        importId: preview.importId,
      }),
    });
    const payload = await response.json();

    assert.equal(response.status, 202);
    assert.equal(payload.success, true);
    assert.equal(typeof payload.data.jobId, "string");

    const completed = await waitForCompletedJob(baseUrl, payload.data.jobId);

    assert.equal(completed.status, "completed");
    assert.equal(completed.progress, 100);
    assert.equal(completed.totalRecords, 25);
    assert.equal(completed.processedRecords, 25);
    assert.equal(completed.totalBatches, 5);
    assert.equal(completed.processedBatches, 5);
    assert.equal(completed.imported, 25);
    assert.equal(completed.records.length, 25);
  } finally {
    await closeTestServer(server);
  }
});

test("GET /api/import/:jobId/status returns 404 for unknown jobs", async () => {
  const { server, baseUrl } = await startTestServer();

  try {
    const response = await fetch(
      `${baseUrl}/api/import/00000000-0000-4000-8000-000000000000/status`
    );
    const payload = await response.json();

    assert.equal(response.status, 404);
    assert.equal(payload.success, false);
  } finally {
    await closeTestServer(server);
  }
});

test("import progress increases after each actual batch", async () => {
  env.AI_BATCH_SIZE = 2;
  const progressEvents: number[] = [];

  const result = await importLeads(
    Array.from({ length: 5 }, (_, index) => ({
      cust_nm: `Lead ${index + 1}`,
      primary_mail: `lead${index + 1}@example.com`,
    })),
    (progress) => {
      progressEvents.push(progress.processedBatches);
    }
  );

  assert.deepEqual(progressEvents, [1, 2, 3]);
  assert.equal(result.imported, 5);
});

test("failed exhausted batches count rows as skipped and create batch errors", async () => {
  env.AI_BATCH_SIZE = 2;
  const originalTransformRows = MockProvider.prototype.transformRows;

  MockProvider.prototype.transformRows = async () => {
    throw new Error("503 provider timeout");
  };

  try {
    const progressEvents: Array<{
      processedRecords: number;
      processedBatches: number;
      skipped: number;
    }> = [];
    const result = await importLeads(
      Array.from({ length: 3 }, (_, index) => ({
        cust_nm: `Lead ${index + 1}`,
        primary_mail: `lead${index + 1}@example.com`,
      })),
      (progress) => {
        progressEvents.push({
          processedRecords: progress.processedRecords,
          processedBatches: progress.processedBatches,
          skipped: progress.skipped,
        });
      }
    );

    assert.equal(result.imported, 0);
    assert.equal(result.skipped, 3);
    assert.equal(result.batchErrors.length, 2);
    assert.deepEqual(progressEvents, [
      {
        processedRecords: 2,
        processedBatches: 1,
        skipped: 2,
      },
      {
        processedRecords: 3,
        processedBatches: 2,
        skipped: 3,
      },
    ]);
  } finally {
    MockProvider.prototype.transformRows = originalTransformRows;
  }
});
