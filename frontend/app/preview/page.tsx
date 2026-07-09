"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { ConfirmImportButton } from "@/components/preview/ConfirmImportButton";
import { PreviewHeader } from "@/components/preview/PreviewHeader";
import { PreviewStats } from "@/components/preview/PreviewStats";
import { PreviewTable } from "@/components/preview/PreviewTable";
import { useCsvPreview } from "@/context/csv-preview-context";

export default function PreviewPage() {
  const router = useRouter();
  const { previewData } = useCsvPreview();

  useEffect(() => {
    if (!previewData) {
      router.replace("/");
    }
  }, [previewData, router]);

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

          <ConfirmImportButton />
        </div>
      </section>
    </main>
  );
}
