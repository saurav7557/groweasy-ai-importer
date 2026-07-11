export const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;

export const PREVIEW_ROW_LIMIT = 10;

export const DEFAULT_IMPORT_TTL_MS = 30 * 60 * 1000;

export const DEFAULT_AI_BATCH_SIZE = 20;

export const MAX_AI_RETRY_ATTEMPTS = 3;

export const ALLOWED_MIME_TYPES = new Set([
  "text/csv",
  "application/csv",
  "application/vnd.ms-excel",
  "text/plain",
]);

export const CSV_FIELD_NAME = "file";
