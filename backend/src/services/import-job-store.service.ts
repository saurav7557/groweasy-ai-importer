import { randomUUID } from "node:crypto";

import { env } from "../config/env";
import type {
  CRMRecord,
  ImportJobSnapshot,
  ImportJobStatus,
} from "../types/crm";

export interface BatchError {
  batch: number;
  message: string;
}

interface ImportJob {
  id: string;
  importId: string;
  status: ImportJobStatus;
  totalRecords: number;
  processedRecords: number;
  totalBatches: number;
  processedBatches: number;
  progress: number;
  imported: number;
  skipped: number;
  records: CRMRecord[];
  batchErrors: string[];
  error?: string;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
  timeout: ReturnType<typeof setTimeout>;
}

interface CreateJobInput {
  importId: string;
  totalRecords: number;
  totalBatches: number;
}

type ImportJobUpdate = Partial<
  Pick<
    ImportJob,
    | "status"
    | "processedRecords"
    | "processedBatches"
    | "progress"
    | "imported"
    | "skipped"
    | "records"
    | "batchErrors"
    | "error"
  >
>;

const jobs = new Map<string, ImportJob>();

function toSnapshot(job: ImportJob): ImportJobSnapshot {
  return {
    jobId: job.id,
    importId: job.importId,
    status: job.status,
    totalRecords: job.totalRecords,
    processedRecords: job.processedRecords,
    totalBatches: job.totalBatches,
    processedBatches: job.processedBatches,
    progress: job.progress,
    imported: job.imported,
    skipped: job.skipped,
    records: job.status === "completed" ? job.records : undefined,
    batchErrors:
      job.status === "completed" || job.status === "failed"
        ? job.batchErrors
        : undefined,
    error: job.error,
  };
}

function cleanupExpiredJobs(now = Date.now()): void {
  for (const [jobId, job] of jobs.entries()) {
    if (job.expiresAt <= now) {
      clearTimeout(job.timeout);
      jobs.delete(jobId);
    }
  }
}

function scheduleDelete(jobId: string): ReturnType<typeof setTimeout> {
  const timeout = setTimeout(() => {
    jobs.delete(jobId);
  }, env.IMPORT_JOB_TTL_MS);

  timeout.unref?.();
  return timeout;
}

export function createJob(input: CreateJobInput): ImportJobSnapshot {
  cleanupExpiredJobs();

  const now = Date.now();
  const id = randomUUID();
  const job: ImportJob = {
    id,
    importId: input.importId,
    status: "pending",
    totalRecords: input.totalRecords,
    processedRecords: 0,
    totalBatches: input.totalBatches,
    processedBatches: 0,
    progress: 0,
    imported: 0,
    skipped: 0,
    records: [],
    batchErrors: [],
    createdAt: now,
    updatedAt: now,
    expiresAt: now + env.IMPORT_JOB_TTL_MS,
    timeout: scheduleDelete(id),
  };

  jobs.set(id, job);
  return toSnapshot(job);
}

export function getJob(jobId: string): ImportJobSnapshot | null {
  cleanupExpiredJobs();

  const job = jobs.get(jobId);
  if (!job) return null;

  return toSnapshot(job);
}

export function getActiveJobByImportId(
  importId: string
): ImportJobSnapshot | null {
  cleanupExpiredJobs();

  for (const job of jobs.values()) {
    if (
      job.importId === importId &&
      (job.status === "pending" || job.status === "processing")
    ) {
      return toSnapshot(job);
    }
  }

  return null;
}

export function updateJob(
  jobId: string,
  update: ImportJobUpdate
): ImportJobSnapshot | null {
  const job = jobs.get(jobId);
  if (!job) return null;

  Object.assign(job, update, {
    updatedAt: Date.now(),
  });

  return toSnapshot(job);
}

export function deleteJob(jobId: string): void {
  const job = jobs.get(jobId);
  if (!job) return;

  clearTimeout(job.timeout);
  jobs.delete(jobId);
}

export function clearImportJobStoreForTests(): void {
  for (const job of jobs.values()) {
    clearTimeout(job.timeout);
  }

  jobs.clear();
}
