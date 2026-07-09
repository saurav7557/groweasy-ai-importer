"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CSV_FIELD_NAME = exports.ALLOWED_MIME_TYPES = exports.PREVIEW_ROW_LIMIT = exports.MAX_FILE_SIZE_BYTES = void 0;
exports.MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
exports.PREVIEW_ROW_LIMIT = 10;
exports.ALLOWED_MIME_TYPES = new Set([
    "text/csv",
    "application/csv",
    "application/vnd.ms-excel",
    "text/plain",
]);
exports.CSV_FIELD_NAME = "file";
