"use client";

import { useCallback, useState } from "react";
import { CircleCheck, LoaderCircle, Upload } from "lucide-react";
import { type FileRejection, useDropzone } from "react-dropzone";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const MAX_SIZE_BYTES = 20 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getRejectionMessage(rejection: FileRejection): string {
  const error = rejection.errors[0];
  if (!error) return "Unable to upload this file.";

  switch (error.code) {
    case "file-too-large":
      return "File must be 20 MB or smaller.";
    case "file-invalid-type":
      return "Please upload a CSV file.";
    case "too-many-files":
      return "Please upload one file at a time.";
    default:
      return error.message;
  }
}

export interface UploadCardProps {
  className?: string;
  onContinue?: (file: File) => void;
  isUploading?: boolean;
  uploadError?: string | null;
}

export function UploadCard({
  className,
  onContinue,
  isUploading = false,
  uploadError = null,
}: UploadCardProps) {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const selected = acceptedFiles[0];
    if (!selected) return;

    setFile(selected);
    setError(null);
  }, []);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    onDropRejected: (rejections) => {
      const rejection = rejections[0];
      if (!rejection) return;

      setError(getRejectionMessage(rejection));
    },
    accept: {
      "text/csv": [".csv"],
      "application/vnd.ms-excel": [".csv"],
    },
    maxSize: MAX_SIZE_BYTES,
    maxFiles: 1,
    noClick: true,
    noKeyboard: true,
  });

  const handleContinue = () => {
    if (!file) return;
    onContinue?.(file);
  };

  return (
    <div className={cn("mx-auto w-full max-w-xl px-4 sm:px-0", className)}>
      <input {...getInputProps()} />

      {file ? (
        <Card className="border border-border bg-card shadow-none ring-1 ring-foreground/5">
          <CardContent className="flex flex-col items-center px-6 py-10 text-center sm:px-10 sm:py-12">
            <div className="flex size-12 items-center justify-center rounded-full bg-emerald-500/10">
              <CircleCheck className="size-6 text-emerald-600 dark:text-emerald-400" />
            </div>

            <div className="mt-5 w-full max-w-sm space-y-1">
              <p className="truncate text-sm font-medium text-foreground">
                {file.name}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatFileSize(file.size)}
              </p>
            </div>

            <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:flex-row">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                disabled={isUploading}
                onClick={open}
              >
                Change File
              </Button>
              <Button
                type="button"
                className="flex-1"
                disabled={!file || isUploading}
                onClick={handleContinue}
              >
                {isUploading ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  "Continue to Preview"
                )}
              </Button>
            </div>

            {uploadError && (
              <p className="mt-4 text-xs text-destructive" role="alert">
                {uploadError}
              </p>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card
          className={cn(
            "border border-dashed bg-muted/20 shadow-none ring-0 transition-colors",
            isDragActive
              ? "border-foreground/30 bg-muted/40"
              : "border-border"
          )}
        >
          <CardContent className="p-0">
            <div
              {...getRootProps()}
              className="flex flex-col items-center px-6 py-12 text-center sm:px-10 sm:py-14"
            >
              <div
                className={cn(
                  "flex size-12 items-center justify-center rounded-full border bg-background transition-colors",
                  isDragActive ? "border-foreground/20" : "border-border"
                )}
              >
                <Upload
                  className={cn(
                    "size-5 transition-colors",
                    isDragActive
                      ? "text-foreground"
                      : "text-muted-foreground"
                  )}
                />
              </div>

              <div className="mt-5 space-y-1">
                <p className="text-sm font-medium text-foreground">
                  {isDragActive
                    ? "Drop your CSV here"
                    : "Drag and drop your CSV here"}
                </p>
                <p className="text-sm text-muted-foreground">or</p>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-5"
                onClick={open}
              >
                Browse File
              </Button>

              <p className="mt-6 text-xs text-muted-foreground">
                CSV only • Maximum 20 MB
              </p>

              {error && (
                <p className="mt-3 text-xs text-destructive" role="alert">
                  {error}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
