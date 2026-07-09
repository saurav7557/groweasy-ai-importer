"use client";

import { Hero } from "@/components/hero";
import { UploadCard } from "@/components/upload-card";
import { useUpload } from "@/hooks/useUpload";

export function UploadSection() {
  const { upload, isUploading, uploadError } = useUpload();

  return (
    <main className="flex flex-1 flex-col">
      <Hero />
      <UploadCard
        className="pb-24 sm:pb-32"
        onContinue={upload}
        isUploading={isUploading}
        uploadError={uploadError}
      />
    </main>
  );
}
