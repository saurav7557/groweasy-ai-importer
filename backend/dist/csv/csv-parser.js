"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseCsvBuffer = parseCsvBuffer;
const papaparse_1 = __importDefault(require("papaparse"));
const errors_1 = require("../utils/errors");
const constants_1 = require("../utils/constants");
function normalizeRow(row, columnCount) {
    const normalized = [...row];
    while (normalized.length < columnCount) {
        normalized.push("");
    }
    return normalized.slice(0, columnCount);
}
function parseCsvBuffer(buffer) {
    const content = buffer.toString("utf-8").trim();
    if (!content) {
        throw new errors_1.AppError("CSV file is empty.", 400, errors_1.ErrorCodes.INVALID_CSV);
    }
    const parsed = papaparse_1.default.parse(content, {
        header: false,
        skipEmptyLines: "greedy",
    });
    if (parsed.errors.length > 0) {
        const message = parsed.errors[0]?.message ?? "Failed to parse CSV file.";
        throw new errors_1.AppError(message, 400, errors_1.ErrorCodes.PARSE_ERROR);
    }
    if (parsed.data.length === 0) {
        throw new errors_1.AppError("CSV file contains no data.", 400, errors_1.ErrorCodes.INVALID_CSV);
    }
    const [headerRow, ...dataRows] = parsed.data;
    if (!headerRow || headerRow.every((cell) => cell.trim() === "")) {
        throw new errors_1.AppError("CSV file is missing a header row.", 400, errors_1.ErrorCodes.INVALID_CSV);
    }
    const headers = headerRow.map((cell) => cell.trim());
    const totalColumns = headers.length;
    const totalRows = dataRows.length;
    const allRows = dataRows.map((row) => normalizeRow(row, totalColumns));
    const previewRows = dataRows
        .slice(0, constants_1.PREVIEW_ROW_LIMIT)
        .map((row) => normalizeRow(row, totalColumns));
    return {
        headers,
        previewRows,
        allRows,
        totalRows,
        totalColumns,
    };
}
