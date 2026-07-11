interface ResultsHeaderProps {
  imported: number;
}

export function ResultsHeader({ imported }: ResultsHeaderProps) {
  return (
    <div className="space-y-2 text-center sm:text-left">
      <p className="text-sm font-medium text-muted-foreground">Import Results</p>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Import completed
      </h1>
      <p className="text-sm text-muted-foreground">
        {imported.toLocaleString()} CRM records are ready to export.
      </p>
    </div>
  );
}
