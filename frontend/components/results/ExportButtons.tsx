"use client";

import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { CRMRecord } from "@/types/csv";

interface ExportButtonsProps {
  records: CRMRecord[];
}

export function ExportButtons({ records }: ExportButtonsProps) {
  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(records, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "groweasy-crm-records.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex justify-center sm:justify-end">
      <Button
        type="button"
        className="w-full sm:w-auto"
        disabled={records.length === 0}
        onClick={handleExportJson}
      >
        <Download className="size-4" />
        Export JSON
      </Button>
    </div>
  );
}
