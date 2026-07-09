import path from "node:path";

import { AppError, ErrorCodes } from "../utils/errors";
import { ALLOWED_MIME_TYPES } from "../utils/constants";

function hasCsvExtension(filename: string): boolean {
  return path.extname(filename).toLowerCase() === ".csv";
}

export function validateCsvFile(
  file: Express.Multer.File | undefined
): Express.Multer.File {
  if (!file) {
    throw new AppError("No file uploaded.", 400, ErrorCodes.NO_FILE);
  }

  const isCsvMimeType = ALLOWED_MIME_TYPES.has(file.mimetype);
  const isCsvExtension = hasCsvExtension(file.originalname);

  if (!isCsvMimeType && !isCsvExtension) {
    throw new AppError(
      "Only CSV files are allowed.",
      400,
      ErrorCodes.INVALID_FILE_TYPE
    );
  }

  return file;
}
