import { cn } from "@/lib/utils";

export interface HeroProps {
  className?: string;
}

export function Hero({ className }: HeroProps) {
  return (
    <section
      className={cn(
        "relative w-full px-4 py-24 sm:px-6 sm:py-32 lg:px-8 lg:py-40",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-muted/60 via-background to-background" />

      <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
        <h1 className="text-balance text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.1]">
          Import Any CSV into GrowEasy CRM
        </h1>
        <p className="mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground sm:mt-8 sm:text-xl">
          Upload a spreadsheet and let AI map your columns to the right CRM
          fields - no manual setup, no guesswork.
        </p>
      </div>
    </section>
  );
}
