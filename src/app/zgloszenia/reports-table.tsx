"use client";

import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { zusAccidentReport } from "@/db/schema";

import { getReports } from "./actions";

type ReportWithRelations = typeof zusAccidentReport.$inferSelect;

interface PageProps {
  reports: ReportWithRelations[];
  total: number;
  hasMore: boolean;
}

const formatDateValue = (dateValue: Date | string | null): string => {
  if (dateValue === null) {
    return "N/A";
  }
  return new Date(dateValue).toLocaleDateString("pl-PL");
};

const getStatusVariant = (
  statusValue: string,
): "default" | "success" | "warning" | "destructive" | "info" => {
  const map: Record<
    string,
    "default" | "success" | "warning" | "destructive" | "info"
  > = {
    draft: "warning",
    submitted: "info",
    reviewed: "default",
    approved: "success",
    rejected: "destructive",
  };
  return map[statusValue] ?? "default";
};

export function ReportsTable({ initialData }: { initialData: PageProps }) {
  const [isPending, startTransition] = useTransition();
  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [data, setData] = useState(initialData);

  const handleFilterClick = (newStatus: string) => {
    setStatus(newStatus);
    startTransition(async () => {
      const result = await getReports({ status: newStatus, search });
      setData(result);
    });
  };

  const handleSearchSubmit = (formEvent: React.FormEvent<HTMLFormElement>) => {
    formEvent.preventDefault();
    startTransition(async () => {
      const filterStatus = status === "all" ? undefined : status;
      const result = await getReports({ status: filterStatus, search });
      setData(result);
    });
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="space-y-4">
        <div>
          <h3 className="mb-3 text-lg font-semibold">Filters</h3>
          <div className="flex flex-wrap gap-2">
            {[
              "all",
              "draft",
              "submitted",
              "reviewed",
              "approved",
              "rejected",
            ].map((s) => (
              <Button
                key={s}
                variant={status === s ? "default" : "outline"}
                onClick={() => {
                  handleFilterClick(s);
                }}
                disabled={isPending}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Button>
            ))}
          </div>
        </div>

        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <Input
            placeholder="Search by reporter name..."
            value={search}
            onChange={(inputEvent) => {
              setSearch(inputEvent.target.value);
            }}
            disabled={isPending}
            className="flex-1"
          />
          <Button type="submit" disabled={isPending}>
            <Search className="mr-2 h-4 w-4" />
            Search
          </Button>
        </form>
      </div>

      {/* Stats */}
      <div className="text-muted-foreground text-sm">
        Found {data.total} report{data.total === 1 ? "" : "s"}
      </div>

      {/* Table */}
      {data.reports.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-muted-foreground">No reports found</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Reporter</TableHead>
                <TableHead>Reference #</TableHead>
                <TableHead>Incident Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Employer</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.reports.map((report) => (
                <TableRow key={report.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {report.reporteeFirstName} {report.reporteeLastName}
                      </div>
                      <div className="text-muted-foreground text-sm">
                        {report.reporteeEmail ?? "No email"}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {report.referenceNumber ?? "—"}
                  </TableCell>
                  <TableCell>{formatDateValue(report.incidentDate)}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(report.status)}>
                      {report.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {report.employerName}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {formatDateValue(report.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Link href={`/zgloszenia/${report.id}`}>
                      <Button variant="ghost" size="sm">
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
