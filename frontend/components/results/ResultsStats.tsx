import { Card, CardContent } from "@/components/ui/card";

interface ResultsStatsProps {
  imported: number;
  skipped: number;
}

export function ResultsStats({ imported, skipped }: ResultsStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Card className="shadow-none ring-1 ring-foreground/5">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">Imported</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {imported.toLocaleString()}
          </p>
        </CardContent>
      </Card>
      <Card className="shadow-none ring-1 ring-foreground/5">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">Skipped</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {skipped.toLocaleString()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
