"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CSV_FIELD_NAME = exports.ALLOWED_MIME_TYPES = exports.MAX_AI_RETRY_ATTEMPTS = exports.DEFAULT_AI_BATCH_SIZE = exports.DEFAULT_IMPORT_TTL_MS = exports.PREVIEW_ROW_LIMIT = exports.MAX_FILE_SIZE_BYTES = void 0;
exports.MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
exports.PREVIEW_ROW_LIMIT = 10;
exports.DEFAULT_IMPORT_TTL_MS = 30 * 60 * 1000;
exports.DEFAULT_AI_BATCH_SIZE = 20;
exports.MAX_AI_RETRY_ATTEMPTS = 3;
exports.ALLOWED_MIME_TYPES = new Set([
    "text/csv",
    "application/csv",
    "application/vnd.ms-excel",
    "text/plain",
]);
exports.CSV_FIELD_NAME = "file";
