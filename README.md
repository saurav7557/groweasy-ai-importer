# LeadMapper AI

AI-Powered CSV Importer for GrowEasy CRM

## Live Demo

- Frontend: https://groweasy-ai-importer-five-rho.vercel.app
- Backend: https://groweasy-ai-importer-1d9u.onrender.com

## Assignment Problem

CSV files from lead vendors rarely share a schema. One file may use `cust_nm`, another may use `client`, and another may bury the useful contact details inside notes. The challenge is semantic CRM field mapping, not basic CSV parsing.

LeadMapper AI uploads arbitrary CSVs, previews the first 10 rows, stores the full dataset behind an `importId`, then processes the complete file through a backend import job.

## Features

- Drag and drop CSV upload with file picker fallback
- CSV validation and 20 MB upload limit
- Incremental/chunk-based CSV parsing with PapaParse
- 10-row preview while retaining the complete dataset for import
- Full dataset import through `importId`
- Arbitrary header mapping into the GrowEasy CRM schema
- AIProvider abstraction with OpenAI, Groq, and deterministic mock providers
- AI batch processing with retry and exponential backoff
- Real backend-driven import progress through asynchronous jobs
- Frontend polling that stops on completion, failure, and unmount
- Strict CRM validation and invalid lead skipping
- Virtualized large results table with `@tanstack/react-virtual`
- Dark mode with `next-themes`
- Export JSON for all imported records
- Responsive UI
- Backend unit/integration tests
- Dockerfiles and Docker Compose
- Vercel frontend and Render backend deployment configuration

## Architecture

```mermaid
flowchart TD
  A["CSV Upload"] --> B["Multer"]
  B --> C["Incremental CSV Parser"]
  C --> D["Temporary Import Store"]
  D --> E["Preview"]
  E --> F["Confirm Import"]
  F --> G["Import Job"]
  G --> H["Batch Processor"]
  H --> I["AIProvider"]
  I --> J["Retry"]
  J --> K["Zod Validation"]
  K --> L["Job Progress Store"]
  L --> M["Frontend Polling"]
  M --> N["Virtualized Results Table"]
  N --> O["Export JSON"]
```

## AI Prompt Engineering

The OpenAI and Groq providers use the same extraction prompt focused on semantic inference across arbitrary headers and row values. It asks the model to infer names, emails, phones, locations, source campaigns, statuses, notes, and descriptions even when column names differ from the target CRM schema.

The prompt enforces:

- Exact 15-field GrowEasy CRM output
- Strict JSON-only response
- `crm_status` restricted to `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, or `SALE_DONE`
- `data_source` restricted to known GrowEasy campaign values or empty string
- Multiple email handling by keeping the primary email and placing extras in `crm_note`
- Multiple phone handling by keeping the primary phone and placing extras in `crm_note`
- `crm_note` fallback for useful unmapped context
- Invalid lead exclusion when both email and phone are missing
- Few-shot examples for messy headers and real estate lead context

Server-side Zod validation still runs after provider output. The backend does not trust raw model responses.

## CRM Schema

Every exported CRM record contains these 15 fields:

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

## Bonus Features

- [x] Drag & Drop
- [x] Real AI Processing Progress
- [x] Incremental CSV Parsing
- [x] AI Batch Retry
- [x] Virtualized Results Table
- [x] Dark Mode
- [x] Unit Tests
- [x] Docker Setup
- [x] Vercel + Render Deployment
- [x] Detailed README

## API Documentation

### GET `/health`

Returns backend health.

### POST `/api/upload`

Multipart form upload with the CSV file in field `file`.

Response data:

```json
{
  "importId": "uuid",
  "fileName": "leads.csv",
  "headers": ["cust_nm", "primary_mail"],
  "rows": [["Asha", "asha@example.com"]],
  "totalRows": 1000,
  "totalColumns": 2
}
```

`rows` contains preview rows only. The backend import store keeps the complete dataset until confirm import.

### POST `/api/import`

Starts an asynchronous import job and returns immediately.

```json
{
  "importId": "uuid"
}
```

Response status: `202`

```json
{
  "success": true,
  "message": "Import processing started.",
  "data": {
    "jobId": "uuid"
  },
  "errors": []
}
```

### GET `/api/import/:jobId/status`

Returns job progress. Completed jobs include `records` and `batchErrors`.

```json
{
  "success": true,
  "message": "Import job status retrieved.",
  "data": {
    "jobId": "uuid",
    "status": "processing",
    "totalRecords": 1000,
    "processedRecords": 720,
    "totalBatches": 50,
    "processedBatches": 36,
    "progress": 72,
    "imported": 710,
    "skipped": 10
  },
  "errors": []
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

Render backend:

```bash
PORT=5000
AI_PROVIDER=mock
AI_BATCH_SIZE=20
IMPORT_TTL_MS=1800000
IMPORT_JOB_TTL_MS=1800000
OPENAI_MODEL=gpt-4o-mini
OPENAI_API_KEY=
GROQ_MODEL=llama-3.3-70b-versatile
GROQ_API_KEY=
```

Set `OPENAI_API_KEY` only when `AI_PROVIDER=openai`.
Set `GROQ_API_KEY` only when `AI_PROVIDER=groq`.

Vercel frontend:

```bash
BACKEND_URL=https://groweasy-ai-importer-1d9u.onrender.com
NEXT_PUBLIC_GITHUB_URL=<repository-url>
```

Do not put `OPENAI_API_KEY` in Vercel frontend environment variables.

## AI Provider Configuration

Use the deterministic mock provider for local testing and quota-independent demos:

```bash
AI_PROVIDER=mock
```

Use OpenAI through the provider abstraction:

```bash
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini
```

Use Groq through its OpenAI-compatible API:

```bash
AI_PROVIDER=groq
GROQ_API_KEY=gsk_...
GROQ_MODEL=llama-3.3-70b-versatile
```

The production AI architecture supports OpenAI and Groq through the AIProvider abstraction. The deterministic mock provider is retained for local testing and quota-independent demonstration. Providers never silently fall back to mock; if a production provider fails after retry exhaustion, the affected batch is reported as skipped with a batch error.

## Docker

```bash
docker compose up --build
```

The browser calls the frontend at `http://localhost:3000`. The frontend proxies `/api/*` to the backend container through `BACKEND_URL=http://backend:5000`, so internal Docker hostnames are not exposed to browser JavaScript.

## Testing

Backend:

```bash
cd backend
npm run build
npm test
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Deployment

- Frontend: Vercel
- Backend: Render

The frontend uses Next.js rewrites through `BACKEND_URL`. The backend owns provider credentials, CORS, upload parsing, import jobs, and OpenAI access.

## Manual Production Test Checklist

- Open the Vercel URL.
- Upload a valid CSV by drag-and-drop.
- Confirm only the first 10 rows are previewed.
- Confirm import starts and progress appears.
- Watch progress update from backend status polling.
- Confirm the app navigates to `/results` only after completion.
- Confirm imported/skipped counts match the status response.
- Export JSON and verify all imported records are included.
- Try a CSV with invalid/no-contact rows and confirm they are skipped.
- Try dark mode and reload the page.
- Check backend `/health`.

## Trade-offs

- In-memory CSV store and in-memory job store keep the assignment simple, but production should use Redis, object storage, or a database.
- Polling is simpler than WebSockets and works well for this scope.
- Batches run sequentially to avoid provider quota spikes.
- The mock provider is deterministic for demos and tests, but it is not real AI.

Production improvements:

- Redis-backed import/job state
- Durable object storage for uploaded CSVs
- Queue and worker processes
- Shared job state across backend instances
- Import history and authenticated users
