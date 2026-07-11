import Link from "next/link";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={cn("size-4", className)}
      aria-hidden="true"
    >
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}

function LeadMapperLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn(
        "group flex min-w-0 items-center gap-2.5 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/30",
        className
      )}
    >
      <div className="relative flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-background transition-colors group-hover:bg-muted">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="size-4 text-foreground"
          aria-hidden="true"
        >
          <circle cx="12" cy="8" r="2.5" fill="currentColor" />
          <circle cx="7" cy="16" r="2" fill="currentColor" opacity="0.5" />
          <circle cx="17" cy="16" r="2" fill="currentColor" opacity="0.5" />
          <path
            d="M12 10.5v2M10.5 14.5 8.5 15M13.5 14.5l2 2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <span className="truncate text-sm font-semibold tracking-tight text-foreground sm:text-base">
        LeadMapper
        <span className="ml-1 font-normal text-muted-foreground">AI</span>
      </span>
    </Link>
  );
}

export interface NavbarProps {
  className?: string;
  githubUrl?: string;
}

export function Navbar({
  className,
  githubUrl = process.env.NEXT_PUBLIC_GITHUB_URL ?? "https://github.com",
}: NavbarProps) {
  return (
    <header
      className={cn(
        "sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-lg supports-backdrop-filter:bg-background/60",
        className
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4 sm:h-16 sm:px-6 lg:px-8"
      >
        <LeadMapperLogo />
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="icon-sm"
            render={
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="View source on GitHub"
              />
            }
          >
            <GitHubIcon />
          </Button>
        </div>
      </nav>
    </header>
  );
}
