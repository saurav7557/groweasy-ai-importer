"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const multer_1 = __importDefault(require("multer"));
const errors_1 = require("../utils/errors");
const constants_1 = require("../utils/constants");
const api_1 = require("../types/api");
function errorHandler(error, _request, response, _next) {
    if (error instanceof errors_1.AppError) {
        response
            .status(error.statusCode)
            .json((0, api_1.createErrorResponse)(error.message, error.errors));
        return;
    }
    if (error instanceof multer_1.default.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            const message = `File must be ${constants_1.MAX_FILE_SIZE_BYTES / (1024 * 1024)} MB or smaller.`;
            response.status(413).json((0, api_1.createErrorResponse)(message));
            return;
        }
        response.status(400).json((0, api_1.createErrorResponse)(error.message));
        return;
    }
    console.error("Unhandled error:", error);
    response
        .status(500)
        .json((0, api_1.createErrorResponse)("An unexpected error occurred."));
}
