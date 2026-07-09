"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCsvFile = validateCsvFile;
const node_path_1 = __importDefault(require("node:path"));
const errors_1 = require("../utils/errors");
const constants_1 = require("../utils/constants");
function hasCsvExtension(filename) {
    return node_path_1.default.extname(filename).toLowerCase() === ".csv";
}
function validateCsvFile(file) {
    if (!file) {
        throw new errors_1.AppError("No file uploaded.", 400, errors_1.ErrorCodes.NO_FILE);
    }
    const isCsvMimeType = constants_1.ALLOWED_MIME_TYPES.has(file.mimetype);
    const isCsvExtension = hasCsvExtension(file.originalname);
    if (!isCsvMimeType && !isCsvExtension) {
        throw new errors_1.AppError("Only CSV files are allowed.", 400, errors_1.ErrorCodes.INVALID_FILE_TYPE);
    }
    return file;
}
