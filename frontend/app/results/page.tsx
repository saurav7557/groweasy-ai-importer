"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";

import { ExportButtons } from "@/components/results/ExportButtons";
import { ResultsHeader } from "@/components/results/ResultsHeader";
import { ResultsStats } from "@/components/results/ResultsStats";
import { ResultsTable } from "@/components/results/ResultsTable";
import { useImportResult } from "@/context/import-context";
import type { ImportResult } from "@/types/csv";

function parseStoredResult(value: string | null): ImportResult | null {
  if (!value) return null;

  try {
    const parsed = JSON.parse(value) as ImportResult;

    if (
      typeof parsed.imported === "number" &&
      typeof parsed.skipped === "number" &&
      Array.isArray(parsed.records)
    ) {
      return parsed;
    }
  } catch {
    return null;
  }

  return null;
}

function subscribeToStoredResult(): () => void {
  return () => undefined;
}

function getStoredResultSnapshot(): string | null {
  return sessionStorage.getItem("importResult");
}

function getServerStoredResultSnapshot(): string | null {
  return null;
}

export default function ResultsPage() {
  const router = useRouter();
  const { result } = useImportResult();
  const storedResultValue = useSyncExternalStore(
    subscribeToStoredResult,
    getStoredResultSnapshot,
    getServerStoredResultSnapshot
  );
  const storedResult = useMemo(
    () => parseStoredResult(storedResultValue),
    [storedResultValue]
  );
  const currentResult = result ?? storedResult;

  useEffect(() => {
    if (!currentResult) {
      router.replace("/");
    }
  }, [currentResult, router]);

  if (!currentResult) {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <p className="text-sm text-muted-foreground">Loading results...</p>
      </main>
    );
  }

  return (
    <main className="flex flex-1 flex-col">
      <section className="mx-auto w-full max-w-6xl flex-1 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="space-y-8">
          <ResultsHeader imported={currentResult.imported} />
          <ResultsStats
            imported={currentResult.imported}
            skipped={currentResult.skipped}
          />
          <ResultsTable records={currentResult.records} />
          <ExportButtons records={currentResult.records} />
        </div>
      </section>
    </main>
  );
}
