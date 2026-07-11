import { importLeads } from "./import/import.service";
import { updateJob } from "./import-job-store.service";

function getSafeErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) {
    return "Import processing failed.";
  }

  if (/api[_-]?key|token|secret|authorization/i.test(error.message)) {
    return "Import processing failed due to provider configuration.";
  }

  return error.message;
}

export async function processImportJob(
  jobId: string,
  rows: Record<string, string>[],
  totalBatches: number
): Promise<void> {
  updateJob(jobId, {
    status: "processing",
  });

  try {
    const result = await importLeads(rows, (progress) => {
      updateJob(jobId, {
        status: "processing",
        processedRecords: progress.processedRecords,
        processedBatches: progress.processedBatches,
        progress: progress.progress,
        imported: progress.imported,
        skipped: progress.skipped,
      });
    });

    updateJob(jobId, {
      status: "completed",
      processedRecords: rows.length,
      processedBatches: totalBatches,
      progress: 100,
      imported: result.imported,
      skipped: result.skipped,
      records: result.records,
      batchErrors: result.batchErrors,
    });
  } catch (error) {
    const safeMessage = getSafeErrorMessage(error);
    console.error("Import job failed:", error);
    updateJob(jobId, {
      status: "failed",
      error: safeMessage,
    });
  }
}
