import type { ApiErrorResponse, CsvPreviewResponse } from "@/types/csv";
import { CSV_UPLOAD_FIELD } from "@/types/csv";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

export class ApiRequestError extends Error {
  readonly statusCode: number;
  readonly code?: string;

  constructor(message: string, statusCode: number, code?: string) {
    super(message);
    this.name = "ApiRequestError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

async function parseErrorResponse(response: Response): Promise<ApiRequestError> {
  try {
    const body = (await response.json()) as ApiErrorResponse;
    return new ApiRequestError(
      body.error ?? "Upload failed.",
      response.status,
      body.code
    );
  } catch {
    return new ApiRequestError(
      "Upload failed. Please try again.",
      response.status
    );
  }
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

  return (await response.json()) as CsvPreviewResponse;
}
