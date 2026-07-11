"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processCsvUpload = processCsvUpload;
const csv_validator_1 = require("../csv/csv-validator");
const csv_parser_1 = require("../csv/csv-parser");
const upload_store_service_1 = require("./upload-store.service");
function processCsvUpload(file) {
    const validatedFile = (0, csv_validator_1.validateCsvFile)(file);
    const parsed = (0, csv_parser_1.parseCsvBuffer)(validatedFile.buffer);
    const dataset = (0, upload_store_service_1.saveImportDataset)(validatedFile.originalname, parsed);
    return {
        importId: dataset.id,
        fileName: dataset.fileName,
        headers: parsed.headers,
        rows: parsed.previewRows,
        totalRows: parsed.totalRows,
        totalColumns: parsed.totalColumns,
    };
}
