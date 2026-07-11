"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { ImportResult } from "@/types/csv";

interface ImportContextType {
  result: ImportResult | null;
  setResult: (data: ImportResult) => void;
  clearResult: () => void;
}

const ImportContext = createContext<ImportContextType | null>(null);

export function ImportProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [result, setImportResult] = useState<ImportResult | null>(null);

  const setResult = useCallback((data: ImportResult) => {
    setImportResult(data);
  }, []);

  const clearResult = useCallback(() => {
    setImportResult(null);
  }, []);

  const value = useMemo(
    () => ({
      result,
      setResult,
      clearResult,
    }),
    [result, setResult, clearResult]
  );

  return (
    <ImportContext.Provider value={value}>
      {children}
    </ImportContext.Provider>
  );
}

export function useImportResult(): ImportContextType {
  const context = useContext(ImportContext);

  if (!context) {
    throw new Error("useImportResult must be used inside ImportProvider");
  }

  return context;
}
