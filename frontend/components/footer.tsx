import { cn } from "@/lib/utils";

export interface FooterProps {
  className?: string;
}

export function Footer({ className }: FooterProps) {
  return (
    <footer
      className={cn(
        "mt-auto border-t border-border/50 bg-background",
        className
      )}
    >
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <p className="text-center text-sm text-muted-foreground">
          Built for GrowEasy Assignment - AI Powered CSV Importer
        </p>
      </div>
    </footer>
  );
}
