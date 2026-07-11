import type { Request, Response } from "express";
import { z } from "zod";

import { importLeads } from "../services/import/import.service";
import { createSuccessResponse } from "../types/api";
import type { ImportRequestBody } from "../types/crm";
import { asyncHandler } from "../utils/async-handler";
import { AppError, ErrorCodes } from "../utils/errors";

const ImportRequestSchema = z.object({
  headers: z.array(z.string().trim().min(1)).min(1),
  rows: z.array(z.array(z.string())).default([]),
});

function buildRows({ headers, rows }: ImportRequestBody): Record<string, string>[] {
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

    const sourceRows = buildRows(parsed.data);
    const records = await importLeads(sourceRows);

    response.status(200).json(
      createSuccessResponse("Import completed successfully.", {
      imported: records.length,
        skipped: sourceRows.length - records.length,
      records,
      })
    );
  }
);
