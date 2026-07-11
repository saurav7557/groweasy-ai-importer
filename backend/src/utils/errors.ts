export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;
  readonly errors: string[];

  constructor(
    message: string,
    statusCode: number,
    code: string,
    errors: string[] = [message]
  ) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
  }
}

export const ErrorCodes = {
  INVALID_FILE_TYPE: "INVALID_FILE_TYPE",
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  NO_FILE: "NO_FILE",
  INVALID_CSV: "INVALID_CSV",
  INVALID_IMPORT_REQUEST: "INVALID_IMPORT_REQUEST",
  INVALID_IMPORT_ID: "INVALID_IMPORT_ID",
  INVALID_AI_PROVIDER: "INVALID_AI_PROVIDER",
  PARSE_ERROR: "PARSE_ERROR",
} as const;
