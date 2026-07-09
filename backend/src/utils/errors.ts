export class AppError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(message: string, statusCode: number, code: string) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export const ErrorCodes = {
  INVALID_FILE_TYPE: "INVALID_FILE_TYPE",
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  NO_FILE: "NO_FILE",
  INVALID_CSV: "INVALID_CSV",
  PARSE_ERROR: "PARSE_ERROR",
} as const;
