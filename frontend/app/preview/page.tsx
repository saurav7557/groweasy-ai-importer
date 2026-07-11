"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmImportButton } from "@/components/preview/ConfirmImportButton";
import { ImportProgress } from "@/components/preview/ImportProgress";
import { PreviewHeader } from "@/components/preview/PreviewHeader";
import { PreviewStats } from "@/components/preview/PreviewStats";
import { PreviewTable } from "@/components/preview/PreviewTable";
import { useCsvPreview } from "@/context/csv-preview-context";
import { useImportResult } from "@/context/import-context";
import { getImportStatus, startImport } from "@/services/api";
import type { ImportJobSnapshot } from "@/types/csv";

const POLL_INTERVAL_MS = 1000;

export default function PreviewPage() {
  const router = useRouter();
  const { previewData } = useCsvPreview();
  const { setResult } = useImportResult();
  const [loading, setLoading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<ImportJobSnapshot | null>(null);
  const pollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pollingActiveRef = useRef(false);

  useEffect(() => {
    if (!previewData) {
      router.replace("/");
    }
  }, [previewData, router]);

  const stopPolling = useCallback(() => {
    pollingActiveRef.current = false;

    if (pollTimeoutRef.current) {
      clearTimeout(pollTimeoutRef.current);
      pollTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => stopPolling, [stopPolling]);

  const pollImportStatus = useCallback(
    (jobId: string) => {
      const poll = async () => {
        if (!pollingActiveRef.current) return;

        try {
          const status = await getImportStatus(jobId);

          if (!pollingActiveRef.current) return;

          setJobStatus(status);

          if (status.status === "completed") {
            stopPolling();

            const result = {
              imported: status.imported,
              skipped: status.skipped,
              records: status.records ?? [],
              batchErrors: status.batchErrors ?? [],
            };

            setResult(result);
            sessionStorage.setItem("importResult", JSON.stringify(result));
            router.push("/results");
            return;
          }

          if (status.status === "failed") {
            stopPolling();
            setLoading(false);
            setImportError(status.error ?? "Import failed. Please try again.");
            return;
          }

          pollTimeoutRef.current = setTimeout(poll, POLL_INTERVAL_MS);
        } catch {
          if (!pollingActiveRef.current) return;
          pollTimeoutRef.current = setTimeout(poll, POLL_INTERVAL_MS);
        }
      };

      pollingActiveRef.current = true;
      pollTimeoutRef.current = setTimeout(poll, POLL_INTERVAL_MS);
    },
    [router, setResult, stopPolling]
  );

  const handleImport = async () => {
    try {
      setLoading(true);
      setImportError(null);
      setJobStatus(null);

      if (!previewData) {
        throw new Error("Preview data is unavailable. Please upload the CSV again.");
      }

      const { jobId } = await startImport(previewData.importId);
      setJobStatus({
        jobId,
        importId: previewData.importId,
        status: "pending",
        totalRecords: previewData.totalRows,
        processedRecords: 0,
        totalBatches: 0,
        processedBatches: 0,
        progress: 0,
        imported: 0,
        skipped: 0,
      });
      pollImportStatus(jobId);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Import failed. Please try again.";
      stopPolling();
      setLoading(false);
      setImportError(message);
    }
  };

  if (!previewData) {
    return null;
  }

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-8">
          <PreviewHeader fileName={previewData.fileName} />

          <PreviewStats
            totalRows={previewData.totalRows}
            totalColumns={previewData.totalColumns}
          />

          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Showing first {previewData.rows.length} of{" "}
              {previewData.totalRows.toLocaleString()} rows
            </p>

            <PreviewTable
              headers={previewData.headers}
              rows={previewData.rows}
            />
          </div>

          <ConfirmImportButton
            disabled={loading}
            isLoading={loading}
            onConfirm={handleImport}
          />

          {jobStatus && (
            <ImportProgress status={jobStatus.status} progress={jobStatus} />
          )}

          {importError && (
            <p className="text-center text-sm text-destructive sm:text-right" role="alert">
              {importError}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
