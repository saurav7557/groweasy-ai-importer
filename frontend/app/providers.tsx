"use client";

import { ThemeProvider } from "next-themes";

import { CsvPreviewProvider } from "@/context/csv-preview-context";
import { ImportProvider } from "@/context/import-context";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <CsvPreviewProvider>
        <ImportProvider>{children}</ImportProvider>
      </CsvPreviewProvider>
    </ThemeProvider>
  );
}
