import type {
  ApiResponse,
  CsvPreviewResponse,
  ImportJobSnapshot,
  ImportResult,
  StartImportResponse,
} from "@/types/csv";
import { CSV_UPLOAD_FIELD } from "@/types/csv";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiRequestError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ApiRequestError";
    this.statusCode = statusCode;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiRequestError> {
  try {
    const body = (await response.json()) as ApiResponse<null>;
    return new ApiRequestError(
      body.message || body.errors[0] || "Request failed.",
      response.status
    );
  } catch {
    return new ApiRequestError(
      "Request failed. Please try again.",
      response.status
    );
  }
}

async function postJson<TResponse>(
  path: string,
  body: unknown
): Promise<TResponse> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const payload = (await response.json()) as ApiResponse<TResponse>;

  if (!payload.success || !payload.data) {
    throw new ApiRequestError(
      payload.message || "Request failed.",
      response.status
    );
  }

  return payload.data;
}

export async function uploadCsv(file: File): Promise<CsvPreviewResponse> {
  const formData = new FormData();
  formData.append(CSV_UPLOAD_FIELD, file);

  const response = await fetch(`${API_BASE_URL}/api/upload`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const payload = (await response.json()) as ApiResponse<CsvPreviewResponse>;

  if (!payload.success || !payload.data) {
    throw new ApiRequestError(payload.message || "Upload failed.", response.status);
  }

  return payload.data;
}

export async function importCsvById(importId: string): Promise<ImportResult> {
  return postJson<ImportResult>("/api/import", {
    importId,
  });
}

export async function startImport(
  importId: string
): Promise<StartImportResponse> {
  return postJson<StartImportResponse>("/api/import", {
    importId,
  });
}

export async function getImportStatus(
  jobId: string
): Promise<ImportJobSnapshot> {
  const response = await fetch(`${API_BASE_URL}/api/import/${jobId}/status`);

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const payload = (await response.json()) as ApiResponse<ImportJobSnapshot>;

  if (!payload.success || !payload.data) {
    throw new ApiRequestError(
      payload.message || "Unable to retrieve import status.",
      response.status
    );
  }

  return payload.data;
}
