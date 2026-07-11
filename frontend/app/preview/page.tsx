"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmImportButton } from "@/components/preview/ConfirmImportButton";
import { PreviewHeader } from "@/components/preview/PreviewHeader";
import { PreviewStats } from "@/components/preview/PreviewStats";
import { PreviewTable } from "@/components/preview/PreviewTable";
import { useCsvPreview } from "@/context/csv-preview-context";
import { useImportResult } from "@/context/import-context";
import { importCsvById } from "@/services/api";

export default function PreviewPage() {
  const router = useRouter();
  const { previewData } = useCsvPreview();
  const { setResult } = useImportResult();
  const [loading, setLoading] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);

  useEffect(() => {
    if (!previewData) {
      router.replace("/");
    }
  }, [previewData, router]);

  if (!previewData) {
    return null;
  }

  const handleImport = async () => {
    try {
      setLoading(true);
      setImportError(null);

      const result = await importCsvById(previewData.importId);
      setResult(result);
      sessionStorage.setItem("importResult", JSON.stringify(result));
      router.push("/results");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Import failed. Please try again.";
      setImportError(message);
    } finally {
      setLoading(false);
    }
  };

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

          {loading && (
            <p className="text-center text-sm text-muted-foreground sm:text-right">
              AI is mapping CSV fields into GrowEasy CRM records.
            </p>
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
