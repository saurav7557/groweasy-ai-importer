import { env } from "../../config/env";
import type { CRMRecord, ImportProgress, ImportResult } from "../../types/crm";
import { MAX_AI_RETRY_ATTEMPTS } from "../../utils/constants";
import { createAIProvider } from "../ai/provider.factory";
import { createBatches } from "../batch/batch.service";
import { mapCRMRecord } from "../mapping/crm.mapper";
import { isTransientError, retryWithBackoff } from "../retry/retry.service";
import {
  hasValidCreatedAt,
  isImportableRecord,
} from "../validator/crm-record.validator";
import { validateResponseRecords } from "../validator/response.validator";

function getBatchSize(): number {
  return Number.isFinite(env.AI_BATCH_SIZE) && env.AI_BATCH_SIZE > 0
    ? env.AI_BATCH_SIZE
    : 20;
}

function normalizeValidatedRecords(records: CRMRecord[]): CRMRecord[] {
  return records
    .map(mapCRMRecord)
    .map((record) => ({
      ...record,
      created_at: hasValidCreatedAt(record) ? record.created_at : "",
    }))
    .filter(isImportableRecord);
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Unknown AI batch failure";
}

export async function importLeads(
  rows: Record<string, string>[],
  onProgress?: (progress: ImportProgress) => void
): Promise<ImportResult> {
  const provider = createAIProvider();
  const batches = createBatches(rows, getBatchSize());
  const records: CRMRecord[] = [];
  const batchErrors: string[] = [];
  let processedRecords = 0;
  let processedBatches = 0;

  function emitProgress(): void {
    const progress =
      batches.length === 0
        ? 100
        : Math.round((processedBatches / batches.length) * 100);

    onProgress?.({
      processedRecords,
      totalRecords: rows.length,
      processedBatches,
      totalBatches: batches.length,
      imported: records.length,
      skipped: processedRecords - records.length,
      progress,
    });
  }

  if (rows.length === 0) {
    emitProgress();
  }

  for (const [index, batch] of batches.entries()) {
    try {
      const rawBatchResult = await retryWithBackoff(
        () => provider.transformRows(batch),
        {
          attempts: MAX_AI_RETRY_ATTEMPTS,
          initialDelayMs: 500,
          shouldRetry: isTransientError,
        }
      );
      const validated = validateResponseRecords(rawBatchResult);
      for (const issue of validated.issues) {
        batchErrors.push(
          `Batch ${index + 1}, record ${issue.index + 1} rejected: ${issue.message}`
        );
      }
      const normalized = normalizeValidatedRecords(validated.records);

      if (normalized.length > batch.length) {
        batchErrors.push(
          `Batch ${index + 1}: provider returned more records than input rows; extra records were ignored.`
        );
      }

      records.push(...normalized.slice(0, batch.length));
    } catch (error) {
      const message = `Batch ${index + 1} failed after retries: ${getErrorMessage(error)}`;
      console.error(message);
      batchErrors.push(message);
    } finally {
      processedBatches += 1;
      processedRecords += batch.length;
      emitProgress();
    }
  }

  return {
    imported: records.length,
    skipped: rows.length - records.length,
    records,
    batchErrors,
  };
}
