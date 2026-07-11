"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorCodes = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    code;
    errors;
    constructor(message, statusCode, code, errors = [message]) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;
        this.errors = errors;
    }
}
exports.AppError = AppError;
exports.ErrorCodes = {
    INVALID_FILE_TYPE: "INVALID_FILE_TYPE",
    FILE_TOO_LARGE: "FILE_TOO_LARGE",
    NO_FILE: "NO_FILE",
    INVALID_CSV: "INVALID_CSV",
    INVALID_IMPORT_REQUEST: "INVALID_IMPORT_REQUEST",
    INVALID_IMPORT_ID: "INVALID_IMPORT_ID",
    INVALID_AI_PROVIDER: "INVALID_AI_PROVIDER",
    PARSE_ERROR: "PARSE_ERROR",
};
