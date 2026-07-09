"use client";

import { CsvPreviewProvider } from "@/context/csv-preview-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return <CsvPreviewProvider>{children}</CsvPreviewProvider>;
}
