"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import { useCsvPreview } from "@/context/csv-preview-context";
import { uploadCsv } from "@/services/api";

interface UseUploadResult {
  upload: (file: File) => Promise<void>;
  isUploading: boolean;
  uploadError: string | null;
  clearUploadError: () => void;
}

export function useUpload(): UseUploadResult {
  const router = useRouter();
  const { setPreviewData } = useCsvPreview();
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const clearUploadError = useCallback(() => {
    setUploadError(null);
  }, []);

  const upload = useCallback(
    async (file: File) => {
      setIsUploading(true);
      setUploadError(null);

      try {
        const preview = await uploadCsv(file);

        setPreviewData({
          ...preview,
          fileName: file.name,
        });

        router.push("/preview");
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Upload failed. Please try again.";

        setUploadError(message);
      } finally {
        setIsUploading(false);
      }
    },
    [router, setPreviewData]
  );

  return {
    upload,
    isUploading,
    uploadError,
    clearUploadError,
  };
}
