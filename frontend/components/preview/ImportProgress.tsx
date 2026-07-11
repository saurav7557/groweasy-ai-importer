import { Badge } from "@/components/ui/badge";
import type { ImportJobSnapshot, ImportJobStatus } from "@/types/csv";

interface ImportProgressProps {
  status: ImportJobStatus;
  progress?: ImportJobSnapshot | null;
}

function clampProgress(value: number | undefined): number {
  if (typeof value !== "number" || Number.isNaN(value)) return 0;
  return Math.min(100, Math.max(0, value));
}

function getStatusText(status: ImportJobStatus): string {
  switch (status) {
    case "pending":
      return "Preparing import...";
    case "processing":
      return "Processing your CSV";
    case "completed":
      return "Import complete. Opening results...";
    case "failed":
      return "Import failed";
  }
}

export function ImportProgress({ status, progress }: ImportProgressProps) {
  const percentage = clampProgress(progress?.progress);
  const processedRecords = progress?.processedRecords ?? 0;
  const totalRecords = progress?.totalRecords ?? 0;
  const processedBatches = progress?.processedBatches ?? 0;
  const totalBatches = progress?.totalBatches ?? 0;
  const imported = progress?.imported ?? 0;
  const skipped = progress?.skipped ?? 0;

  return (
    <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight">
              {getStatusText(status)}
            </h2>
            <Badge variant={status === "failed" ? "destructive" : "secondary"}>
              {status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            AI is mapping your records into GrowEasy CRM format.
          </p>
        </div>

        <p className="text-3xl font-semibold tabular-nums">{percentage}%</p>
      </div>

      <div className="mt-5 space-y-3">
        <div
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 overflow-hidden rounded-full bg-muted"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2 lg:grid-cols-4">
          <p>
            <span className="font-medium text-foreground">
              {processedRecords.toLocaleString()}
            </span>{" "}
            / {totalRecords.toLocaleString()} records processed
          </p>
          <p>
            Batch{" "}
            <span className="font-medium text-foreground">
              {processedBatches.toLocaleString()}
            </span>{" "}
            of {totalBatches.toLocaleString()}
          </p>
          <p>
            <span className="font-medium text-foreground">
              {imported.toLocaleString()}
            </span>{" "}
            imported
          </p>
          <p>
            <span className="font-medium text-foreground">
              {skipped.toLocaleString()}
            </span>{" "}
            skipped
          </p>
        </div>
      </div>
    </section>
  );
}
