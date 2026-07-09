import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent } from "@/components/ui/card";

interface PreviewTableProps {
  headers: string[];
  rows: string[][];
}

export function PreviewTable({ headers, rows }: PreviewTableProps) {
  return (
    <Card className="overflow-hidden shadow-none ring-1 ring-foreground/5">
      <CardContent className="p-0">
        <div className="max-h-[28rem] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow className="hover:bg-transparent">
                {headers.map((header, index) => (
                  <TableHead key={`${header}-${index}`}>{header}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, rowIndex) => (
                <TableRow key={`row-${rowIndex}`}>
                  {headers.map((header, columnIndex) => (
                    <TableCell key={`${header}-${rowIndex}-${columnIndex}`}>
                      {row[columnIndex] ?? ""}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
