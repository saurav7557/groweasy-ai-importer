"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ErrorCodes = exports.AppError = void 0;
class AppError extends Error {
    statusCode;
    code;
    constructor(message, statusCode, code) {
        super(message);
        this.name = "AppError";
        this.statusCode = statusCode;
        this.code = code;
    }
}
exports.AppError = AppError;
exports.ErrorCodes = {
    INVALID_FILE_TYPE: "INVALID_FILE_TYPE",
    FILE_TOO_LARGE: "FILE_TOO_LARGE",
    NO_FILE: "NO_FILE",
    INVALID_CSV: "INVALID_CSV",
    PARSE_ERROR: "PARSE_ERROR",
};
