import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { CRMRecord, CRMStatus } from "@/types/csv";

const STATUS_LABELS: Record<CRMStatus, string> = {
  GOOD_LEAD_FOLLOW_UP: "Follow up",
  DID_NOT_CONNECT: "Did not connect",
  BAD_LEAD: "Bad lead",
  SALE_DONE: "Sale done",
};

interface ResultsTableProps {
  records: CRMRecord[];
}

export function ResultsTable({ records }: ResultsTableProps) {
  if (records.length === 0) {
    return (
      <Card className="shadow-none ring-1 ring-foreground/5">
        <CardContent className="py-10 text-center text-sm text-muted-foreground">
          No CRM records were created from this CSV.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden shadow-none ring-1 ring-foreground/5">
      <CardContent className="p-0">
        <div className="max-h-[32rem] overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-card">
              <TableRow className="hover:bg-transparent">
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Note</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((record, index) => (
                <TableRow
                  key={`${record.email}-${record.mobile_without_country_code}-${index}`}
                >
                  <TableCell>{record.name || "-"}</TableCell>
                  <TableCell>{record.email || "-"}</TableCell>
                  <TableCell>
                    {[record.country_code, record.mobile_without_country_code]
                      .filter(Boolean)
                      .join(" ") || "-"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={record.crm_status === "BAD_LEAD" ? "destructive" : "secondary"}>
                      {STATUS_LABELS[record.crm_status]}
                    </Badge>
                  </TableCell>
                  <TableCell>{record.data_source || "-"}</TableCell>
                  <TableCell className="max-w-sm whitespace-normal">
                    {record.crm_note || "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
