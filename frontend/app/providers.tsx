"use client";

import { CsvPreviewProvider } from "@/context/csv-preview-context";
import { ImportProvider } from "@/context/import-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <CsvPreviewProvider>
      <ImportProvider>{children}</ImportProvider>
    </CsvPreviewProvider>
  );
}
