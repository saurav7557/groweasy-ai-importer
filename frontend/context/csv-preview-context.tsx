"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { CsvPreviewState } from "@/types/csv";

interface CsvPreviewContextValue {
  previewData: CsvPreviewState | null;
  setPreviewData: (data: CsvPreviewState) => void;
  clearPreviewData: () => void;
}

const CsvPreviewContext = createContext<CsvPreviewContextValue | null>(null);

export function CsvPreviewProvider({ children }: { children: ReactNode }) {
  const [previewData, setPreviewDataState] = useState<CsvPreviewState | null>(
    null
  );

  const setPreviewData = useCallback((data: CsvPreviewState) => {
    setPreviewDataState(data);
  }, []);

  const clearPreviewData = useCallback(() => {
    setPreviewDataState(null);
  }, []);

  const value = useMemo(
    () => ({
      previewData,
      setPreviewData,
      clearPreviewData,
    }),
    [previewData, setPreviewData, clearPreviewData]
  );

  return (
    <CsvPreviewContext.Provider value={value}>
      {children}
    </CsvPreviewContext.Provider>
  );
}

export function useCsvPreview(): CsvPreviewContextValue {
  const context = useContext(CsvPreviewContext);

  if (!context) {
    throw new Error("useCsvPreview must be used within a CsvPreviewProvider");
  }

  return context;
}
