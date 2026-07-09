import { validateCsvFile } from "../csv/csv-validator";
import { parseCsvBuffer } from "../csv/csv-parser";
import type { CsvPreviewResponse } from "../types/csv";

export function processCsvUpload(
  file: Express.Multer.File | undefined
): CsvPreviewResponse {
  const validatedFile = validateCsvFile(file);
  return parseCsvBuffer(validatedFile.buffer);
}
