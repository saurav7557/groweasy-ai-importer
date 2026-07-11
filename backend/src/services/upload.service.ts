import { validateCsvFile } from "../csv/csv-validator";
import { parseCsvBuffer } from "../csv/csv-parser";
import type { CsvPreviewResponse } from "../types/csv";
import { saveImportDataset } from "./upload-store.service";

export function processCsvUpload(
  file: Express.Multer.File | undefined
): CsvPreviewResponse {
  const validatedFile = validateCsvFile(file);
  const parsed = parseCsvBuffer(validatedFile.buffer);
  const dataset = saveImportDataset(validatedFile.originalname, parsed);

  return {
    importId: dataset.id,
    fileName: dataset.fileName,
    headers: parsed.headers,
    rows: parsed.previewRows,
    totalRows: parsed.totalRows,
    totalColumns: parsed.totalColumns,
  };
}
