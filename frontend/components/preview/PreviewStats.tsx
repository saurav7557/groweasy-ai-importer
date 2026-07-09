import { Card, CardContent } from "@/components/ui/card";

interface PreviewStatsProps {
  totalRows: number;
  totalColumns: number;
}

export function PreviewStats({ totalRows, totalColumns }: PreviewStatsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Card className="shadow-none ring-1 ring-foreground/5">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">Total rows</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {totalRows.toLocaleString()}
          </p>
        </CardContent>
      </Card>
      <Card className="shadow-none ring-1 ring-foreground/5">
        <CardContent className="pt-6">
          <p className="text-sm text-muted-foreground">Total columns</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
            {totalColumns.toLocaleString()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
