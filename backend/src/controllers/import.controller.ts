import type { Request, Response } from "express";
import { z } from "zod";

import { env } from "../config/env";
import { processImportJob } from "../services/import-job-processor.service";
import {
  createJob,
  getActiveJobByImportId,
  getJob,
} from "../services/import-job-store.service";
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

function getBatchSize(): number {
  return Number.isFinite(env.AI_BATCH_SIZE) && env.AI_BATCH_SIZE > 0
    ? env.AI_BATCH_SIZE
    : 20;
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

    if (sourceRows.length === 0) {
      throw new AppError(
        "No CSV rows are available for import.",
        400,
        ErrorCodes.INVALID_IMPORT_REQUEST
      );
    }

    const activeJob = getActiveJobByImportId(dataset.id);

    if (activeJob) {
      response.status(202).json(
        createSuccessResponse("Import processing already started.", {
          jobId: activeJob.jobId,
        })
      );
      return;
    }

    const job = createJob({
      importId: dataset.id,
      totalRecords: sourceRows.length,
      totalBatches: Math.ceil(sourceRows.length / getBatchSize()),
    });

    deleteImportDataset(dataset.id);

    void processImportJob(job.jobId, sourceRows, job.totalBatches).catch(
      (error) => {
        console.error("Unhandled import job error:", error);
      }
    );

    response.status(202).json(
      createSuccessResponse("Import processing started.", {
        jobId: job.jobId,
      })
    );
  }
);

export const importStatusController = asyncHandler(
  async (request: Request, response: Response) => {
    const { jobId } = request.params;

    if (typeof jobId !== "string") {
      throw new AppError(
        "Invalid import job id.",
        400,
        ErrorCodes.INVALID_IMPORT_REQUEST
      );
    }

    const job = getJob(jobId);

    if (!job) {
      throw new AppError(
        "Import job does not exist or has expired.",
        404,
        ErrorCodes.INVALID_IMPORT_ID
      );
    }

    response.status(200).json(
      createSuccessResponse("Import job status retrieved.", job)
    );
  }
);
