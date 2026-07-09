"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.processCsvUpload = processCsvUpload;
const csv_validator_1 = require("../csv/csv-validator");
const csv_parser_1 = require("../csv/csv-parser");
function processCsvUpload(file) {
    const validatedFile = (0, csv_validator_1.validateCsvFile)(file);
    return (0, csv_parser_1.parseCsvBuffer)(validatedFile.buffer);
}
