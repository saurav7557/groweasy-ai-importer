# GrowEasy AI-Powered CSV Importer

## Overview

GrowEasy AI Importer solves the assignment's core problem: arbitrary CSV schemas are semantically mapped into a canonical GrowEasy CRM format using an AI extraction layer.

The goal is not just CSV parsing. The application accepts messy CSV exports from sources such as Facebook Leads, Google Ads, real estate CRMs, agency reports, Excel files, and hand-made spreadsheets, then infers CRM fields from arbitrary headers and row context.

## Live Demo

Frontend: https://groweasy-ai-importer-five-rho.vercel.app/

Backend: https://groweasy-ai-importer-1d9u.onrender.com/

## Features

- Drag and drop CSV upload
- CSV file validation and 20 MB upload limit
- Responsive first-10-row preview
- Full-file import using a backend import ID
- AI provider abstraction with mock and OpenAI providers
- Semantic field mapping for arbitrary headers
- Batch processing with configurable batch size
- Transient AI retry with exponential backoff
- Runtime AI output validation with Zod
- Invalid lead skipping when neither email nor phone exists
- Results dashboard
- Complete canonical CRM JSON export
- Sample CSV files for evaluation
- Deployed frontend and backend

## Architecture

```mermaid
flowchart TD
  A["CSV Upload"] --> B["Upload API"]
  B --> C["CSV Validator"]
  C --> D["CSV Parser"]
  D --> E["Temporary Import Store"]
  E --> F["Preview: first 10 rows"]
  F --> G["Confirm Import with importId"]
  G --> H["Import API"]
  H --> I["Batch Service"]
  I --> J["AI Provider"]
  J --> K["Prompt Engineering"]
  K --> L["Zod Validation"]
  L --> M["CRM Normalization"]
  M --> N["Results Page"]
  N --> O["Export JSON"]
```

## AI Extraction Strategy

The extraction layer is designed around semantic inference rather than fixed column names.

It considers:

- Header names such as `cust_nm`, `primary_mail`, `whatsapp_no`, `lead_stage`
- Values such as emails, phone numbers, project names, and status phrases
- Row context such as notes, remarks, campaigns, and real estate project names

The prompt instructs the model to:

- Return strict JSON only
- Use the exact GrowEasy CRM schema
- Avoid hallucinating missing values
- Use empty strings when confidence is low
- Enforce CRM status and data source enums
- Put extra emails and phones in `crm_note`
- Skip records with neither email nor phone
- Preserve useful original notes

Server-side validation still runs after AI output. The backend does not trust raw model output.

## CRM Schema

Every exported CRM record contains exactly these fields:

- `created_at`
- `name`
- `email`
- `country_code`
- `mobile_without_country_code`
- `company`
- `city`
- `state`
- `country`
- `lead_owner`
- `crm_status`
- `crm_note`
- `data_source`
- `possession_time`
- `description`

Allowed `crm_status` values:

- `GOOD_LEAD_FOLLOW_UP`
- `DID_NOT_CONNECT`
- `BAD_LEAD`
- `SALE_DONE`

Allowed `data_source` values:

- `leads_on_demand`
- `meridian_tower`
- `eden_park`
- `varah_swamy`
- `sarjapur_plots`
- empty string when no confident match exists

## AI Provider Architecture

The import service depends on an `AIProvider` interface, not directly on an SDK.

Supported providers:

- `AI_PROVIDER=mock`: deterministic local/demo fallback using heuristic semantic mapping
- `AI_PROVIDER=openai`: real OpenAI extraction provider

The mock provider is not presented as real AI. It exists for local development, testing, and demos when external quota is unavailable. If `AI_PROVIDER=openai` is configured and OpenAI fails, the backend reports the batch failure instead of silently falling back to mock.

## Batch Processing and Retry

CSV rows are processed in sequential batches.

Environment variable:

- `AI_BATCH_SIZE=20`

Transient AI failures are retried up to 3 total attempts with exponential backoff. The importer retries likely transient failures such as rate limits, 5xx errors, timeouts, and network failures.

If one batch fails after retries, the import continues with later batches. Failed batch rows are counted as skipped and batch errors are returned in the API envelope.

## API Endpoints

### GET /health

Response:

```json
{
  "success": true,
  "message": "Service is healthy.",
  "data": {
    "status": "ok"
  },
  "errors": []
}
```

### POST /api/upload

Accepts one CSV file in multipart form field `file`.

Response data:

```json
{
  "importId": "4da82f03-55e7-4b3e-a8e7-8b5f2d7f0d41",
  "fileName": "leads.csv",
  "headers": ["cust_nm", "primary_mail", "whatsapp_no"],
  "rows": [["Rahul", "rahul@example.com", "+91 9876543210"]],
  "totalRows": 23220,
  "totalColumns": 3
}
```

`rows` contains preview rows only. The backend temporary import store retains all parsed rows for the confirm import step.

### POST /api/import

Request:

```json
{
  "importId": "4da82f03-55e7-4b3e-a8e7-8b5f2d7f0d41"
}
```

Response data:

```json
{
  "imported": 100,
  "skipped": 5,
  "records": [],
  "batchErrors": []
}
```

## Local Setup

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Backend:

```bash
PORT=5000
AI_PROVIDER=mock
AI_BATCH_SIZE=20
IMPORT_TTL_MS=1800000
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

Frontend:

```bash
BACKEND_URL=https://groweasy-ai-importer-1d9u.onrender.com
```

No provider API key should ever be exposed to the frontend.

## Running Tests

```bash
cd backend
npm test
```

The focused test suite verifies:

- Preview returns 10 rows while the backend retains the full CSV
- Confirm import processes the complete uploaded dataset
- Arbitrary headers map through the provider architecture
- Invalid records without email or phone are skipped
- CRM status and data source values are whitelisted
- Multiple emails and phones are handled deterministically

## Deployment

Frontend: Vercel

Backend: Render

Render must provide backend environment variables. Vercel should only know the backend URL used for rewrites.

## Trade-offs

- The temporary import store is in memory. This is appropriate for a stateless assignment/demo, but production multi-instance deployments should use Redis, object storage, or a database-backed job store.
- The mock provider is deterministic and useful for testing, but it is not a replacement for a real LLM provider.
- Real AI quality depends on model capability, prompt quality, and provider quota.
- Very large CSV workloads would benefit from asynchronous jobs, persistent import history, and streaming progress.

## Future Improvements

- Redis-backed import state
- Queue-based asynchronous import jobs
- Streaming progress updates
- Virtualized preview/results tables
- Persistent import history
- More provider implementations such as Gemini when SDK credentials and quota are available
