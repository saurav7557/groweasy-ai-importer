"use client";

import { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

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
  const parentRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line react-hooks/incompatible-library
  const rowVirtualizer = useVirtualizer({
    count: records.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 64,
    overscan: 8,
  });
  const virtualRows = rowVirtualizer.getVirtualItems();
  const paddingTop = virtualRows[0]?.start ?? 0;
  const paddingBottom =
    virtualRows.length > 0
      ? rowVirtualizer.getTotalSize() -
        (virtualRows[virtualRows.length - 1]?.end ?? 0)
      : 0;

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
        <div className="border-b border-border px-4 py-3 text-sm text-muted-foreground">
          Showing {records.length.toLocaleString()} imported records
        </div>
        <div ref={parentRef} className="max-h-[32rem] overflow-auto">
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
              {paddingTop > 0 && (
                <TableRow aria-hidden="true">
                  <TableCell colSpan={6} style={{ height: paddingTop, padding: 0 }} />
                </TableRow>
              )}
              {virtualRows.map((virtualRow) => {
                const index = virtualRow.index;
                const record = records[index];

                if (!record) return null;

                return (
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
                  <TableCell className="max-w-sm">
                    <span className="line-clamp-2 whitespace-normal">
                    {record.crm_note || "-"}
                    </span>
                  </TableCell>
                </TableRow>
                );
              })}
              {paddingBottom > 0 && (
                <TableRow aria-hidden="true">
                  <TableCell colSpan={6} style={{ height: paddingBottom, padding: 0 }} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
