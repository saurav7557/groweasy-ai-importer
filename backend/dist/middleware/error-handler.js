"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const multer_1 = __importDefault(require("multer"));
const errors_1 = require("../utils/errors");
const constants_1 = require("../utils/constants");
function errorHandler(error, _request, response, _next) {
    if (error instanceof errors_1.AppError) {
        response.status(error.statusCode).json({
            error: error.message,
            code: error.code,
        });
        return;
    }
    if (error instanceof multer_1.default.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            response.status(413).json({
                error: `File must be ${constants_1.MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB or smaller.`,
                code: errors_1.ErrorCodes.FILE_TOO_LARGE,
            });
            return;
        }
        response.status(400).json({
            error: error.message,
            code: errors_1.ErrorCodes.INVALID_CSV,
        });
        return;
    }
    console.error("Unhandled error:", error);
    response.status(500).json({
        error: "An unexpected error occurred.",
        code: errors_1.ErrorCodes.PARSE_ERROR,
    });
}
