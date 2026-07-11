import Papa from "papaparse";

import type { CsvParseResult } from "../types/csv";
import { AppError, ErrorCodes } from "../utils/errors";
import { PREVIEW_ROW_LIMIT } from "../utils/constants";

function normalizeRow(row: string[], columnCount: number): string[] {
  const normalized = [...row];

  while (normalized.length < columnCount) {
    normalized.push("");
  }

  return normalized.slice(0, columnCount);
}

export function parseCsvBuffer(buffer: Buffer): CsvParseResult {
  const content = buffer.toString("utf-8").trim();

  if (!content) {
    throw new AppError("CSV file is empty.", 400, ErrorCodes.INVALID_CSV);
  }

  const parsed = Papa.parse<string[]>(content, {
    header: false,
    skipEmptyLines: "greedy",
  });

  if (parsed.errors.length > 0) {
    const message = parsed.errors[0]?.message ?? "Failed to parse CSV file.";
    throw new AppError(message, 400, ErrorCodes.PARSE_ERROR);
  }

  if (parsed.data.length === 0) {
    throw new AppError("CSV file contains no data.", 400, ErrorCodes.INVALID_CSV);
  }

  const [headerRow, ...dataRows] = parsed.data;

  if (!headerRow || headerRow.every((cell) => cell.trim() === "")) {
    throw new AppError("CSV file is missing a header row.", 400, ErrorCodes.INVALID_CSV);
  }

  const headers = headerRow.map((cell) => cell.trim());
  const totalColumns = headers.length;
  const totalRows = dataRows.length;
  const allRows = dataRows.map((row) => normalizeRow(row, totalColumns));
  const previewRows = dataRows
    .slice(0, PREVIEW_ROW_LIMIT)
    .map((row) => normalizeRow(row, totalColumns));

  return {
    headers,
    previewRows,
    allRows,
    totalRows,
    totalColumns,
  };
}
