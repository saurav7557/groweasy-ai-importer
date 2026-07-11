import { LoaderCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ConfirmImportButtonProps {
  disabled?: boolean;
  isLoading?: boolean;
  onConfirm?: () => void;
}

export function ConfirmImportButton({
  disabled = false,
  isLoading = false,
  onConfirm,
}: ConfirmImportButtonProps) {
  return (
    <div className="flex justify-center sm:justify-end">
      <Button
        type="button"
        size="lg"
        className="w-full sm:w-auto"
        disabled={disabled || isLoading}
        onClick={onConfirm}
      >
        {isLoading ? (
          <>
            <LoaderCircle className="size-4 animate-spin" />
            Processing leads...
          </>
        ) : (
          "Confirm Import"
        )}
      </Button>
    </div>
  );
}
