import type { Request, Response } from "express";
import { z } from "zod";

import { importLeads } from "../services/import/import.service";
import {
  deleteImportDataset,
  getImportDataset,
} from "../services/upload-store.service";
import { createSuccessResponse } from "../types/api";
import { asyncHandler } from "../utils/async-handler";
import { AppError, ErrorCodes } from "../utils/errors";

const ImportRequestSchema = z.object({
  importId: z.string().uuid(),
});

function buildRows(headers: string[], rows: string[][]): Record<string, string>[] {
  return rows.map((row) =>
    headers.reduce<Record<string, string>>((record, header, index) => {
      record[header] = row[index] ?? "";
      return record;
    }, {})
  );
}

export const importController = asyncHandler(
  async (request: Request, response: Response) => {
    const parsed = ImportRequestSchema.safeParse(request.body);

    if (!parsed.success) {
      throw new AppError(
        "Invalid import payload.",
        400,
        ErrorCodes.INVALID_IMPORT_REQUEST,
        parsed.error.issues.map((issue) => issue.message)
      );
    }

    const dataset = getImportDataset(parsed.data.importId);

    if (!dataset) {
      throw new AppError(
        "Import data expired or does not exist. Please upload the CSV again.",
        404,
        ErrorCodes.INVALID_IMPORT_ID
      );
    }

    const sourceRows = buildRows(dataset.headers, dataset.rows);
    const result = await importLeads(sourceRows);
    deleteImportDataset(dataset.id);

    const message =
      result.batchErrors.length > 0
        ? "Import completed with some skipped records."
        : "Import completed successfully.";

    response.status(200).json(
      createSuccessResponse(message, result, result.batchErrors)
    );
  }
);
