interface PreviewHeaderProps {
  fileName: string;
}

export function PreviewHeader({ fileName }: PreviewHeaderProps) {
  return (
    <div className="space-y-2 text-center sm:text-left">
      <p className="text-sm font-medium text-muted-foreground">CSV Preview</p>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
        Review your data
      </h1>
      <p className="truncate text-sm text-muted-foreground">{fileName}</p>
    </div>
  );
}
