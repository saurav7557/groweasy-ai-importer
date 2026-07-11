import { randomUUID } from "node:crypto";

import { env } from "../config/env";
import type { CsvParseResult } from "../types/csv";

interface StoredImport {
  id: string;
  fileName: string;
  headers: string[];
  rows: string[][];
  totalRows: number;
  totalColumns: number;
  createdAt: number;
  expiresAt: number;
  timeout: ReturnType<typeof setTimeout>;
}

export interface ImportDataset {
  id: string;
  fileName: string;
  headers: string[];
  rows: string[][];
  totalRows: number;
  totalColumns: number;
  expiresAt: number;
}

const imports = new Map<string, StoredImport>();

function toDataset(stored: StoredImport): ImportDataset {
  return {
    id: stored.id,
    fileName: stored.fileName,
    headers: stored.headers,
    rows: stored.rows,
    totalRows: stored.totalRows,
    totalColumns: stored.totalColumns,
    expiresAt: stored.expiresAt,
  };
}

function cleanupExpiredImports(now = Date.now()): void {
  for (const [id, stored] of imports.entries()) {
    if (stored.expiresAt <= now) {
      clearTimeout(stored.timeout);
      imports.delete(id);
    }
  }
}

export function saveImportDataset(
  fileName: string,
  parsed: CsvParseResult
): ImportDataset {
  cleanupExpiredImports();

  const id = randomUUID();
  const createdAt = Date.now();
  const expiresAt = createdAt + env.IMPORT_TTL_MS;
  const timeout = setTimeout(() => {
    imports.delete(id);
  }, env.IMPORT_TTL_MS);

  timeout.unref?.();

  const stored: StoredImport = {
    id,
    fileName,
    headers: parsed.headers,
    rows: parsed.allRows,
    totalRows: parsed.totalRows,
    totalColumns: parsed.totalColumns,
    createdAt,
    expiresAt,
    timeout,
  };

  imports.set(id, stored);
  return toDataset(stored);
}

export function getImportDataset(importId: string): ImportDataset | null {
  cleanupExpiredImports();

  const stored = imports.get(importId);
  if (!stored) return null;

  return toDataset(stored);
}

export function deleteImportDataset(importId: string): void {
  const stored = imports.get(importId);
  if (!stored) return;

  clearTimeout(stored.timeout);
  imports.delete(importId);
}

export function clearImportStoreForTests(): void {
  for (const stored of imports.values()) {
    clearTimeout(stored.timeout);
  }

  imports.clear();
}
