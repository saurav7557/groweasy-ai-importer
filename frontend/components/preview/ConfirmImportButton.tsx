import { Button } from "@/components/ui/button";

interface ConfirmImportButtonProps {
  disabled?: boolean;
  onConfirm?: () => void;
}

export function ConfirmImportButton({
  disabled = false,
  onConfirm,
}: ConfirmImportButtonProps) {
  return (
    <div className="flex justify-center sm:justify-end">
      <Button
        type="button"
        size="lg"
        className="w-full sm:w-auto"
        disabled={disabled}
        onClick={onConfirm}
      >
        Confirm Import
      </Button>
    </div>
  );
}
