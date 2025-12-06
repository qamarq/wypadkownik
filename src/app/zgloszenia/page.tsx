import { desc } from "drizzle-orm";
import { Calendar, FileText, MapPin, User } from "lucide-react";
import Link from "next/link";

import { db } from "@/db";
import { zusAccidentReport } from "@/db/schema";

const getStatusColor = (status: string) => {
  const colors: Record<string, { bg: string; text: string }> = {
    draft: { bg: "bg-yellow-50", text: "text-yellow-700" },
    submitted: { bg: "bg-blue-50", text: "text-blue-700" },
    reviewed: { bg: "bg-purple-50", text: "text-purple-700" },
    approved: { bg: "bg-green-50", text: "text-green-700" },
    rejected: { bg: "bg-red-50", text: "text-red-700" },
  };
  return colors[status] ?? { bg: "bg-gray-50", text: "text-gray-700" };
};

const getStatusLabel = (status: string) => {
  const labels: Record<string, string> = {
    draft: "Wersja robocza",
    submitted: "Wysłane",
    reviewed: "Przejrzane",
    approved: "Zatwierdzone",
    rejected: "Odrzucone",
  };
  return labels[status] ?? status;
};

const formatDate = (date: string | Date | null) => {
  if (date === null) {
    return "N/A";
  }
  return new Date(date).toLocaleDateString("pl-PL", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export default async function ZgloszeniaPage() {
  const reports = await db
    .select()
    .from(zusAccidentReport)
    .orderBy(desc(zusAccidentReport.createdAt))
    .limit(50);

  return (
    <div className="space-y-8 py-6">
      {/* Header Section */}
      <div className="border-b pb-8">
        <h1 className="text-4xl font-bold tracking-tight">
          Zgłoszenia Wypadków
        </h1>
        <p className="text-muted-foreground mt-3 text-lg">
          Lista wszystkich zgłoszonych wypadków i ich statusy
        </p>
      </div>

      {/* Stats Section */}
      <div className="bg-card flex items-center justify-between rounded-lg border p-6">
        <div>
          <p className="text-muted-foreground text-sm font-medium">
            Razem zgłoszeń
          </p>
          <p className="mt-2 text-3xl font-bold">{reports.length}</p>
        </div>
        <div className="bg-primary/10 flex h-12 w-12 items-center justify-center rounded-lg">
          <FileText className="text-primary h-6 w-6" />
        </div>
      </div>

      {/* Reports List Section */}
      {reports.length === 0 ? (
        <div className="rounded-lg border border-dashed py-16 text-center">
          <FileText className="text-muted-foreground/30 mx-auto h-12 w-12" />
          <p className="text-muted-foreground mt-4 text-lg font-medium">
            Brak zgłoszonych wypadków
          </p>
          <p className="text-muted-foreground mt-1 text-sm">
            Zgłoszenia wypadków będą pojawić się tutaj
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Link
              key={report.id}
              href={`/zgloszenia/${report.id}`}
              className="group border-border bg-card hover:border-primary/30 focus-visible:ring-primary block overflow-hidden rounded-lg border transition-all duration-200 hover:shadow-md focus-visible:ring-2 focus-visible:outline-none"
            >
              <div className="p-6">
                {/* Top Row: Name and Status */}
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-semibold tracking-tight">
                      <span className="flex items-center gap-2">
                        <User className="text-muted-foreground h-4 w-4 shrink-0" />
                        {report.reporteeFirstName} {report.reporteeLastName}
                      </span>
                    </h3>
                  </div>
                  <div className="shrink-0">
                    <div
                      className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-medium ${
                        getStatusColor(report.status).bg
                      } ${getStatusColor(report.status).text}`}
                    >
                      {getStatusLabel(report.status)}
                    </div>
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Incident Date */}
                  <div className="flex gap-3">
                    <Calendar className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-muted-foreground text-xs font-medium uppercase">
                        Data wypadku
                      </p>
                      <p className="mt-1 text-sm font-medium">
                        {formatDate(report.incidentDate)}
                      </p>
                    </div>
                  </div>

                  {/* Incident Place */}
                  <div className="flex gap-3">
                    <MapPin className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-muted-foreground text-xs font-medium uppercase">
                        Miejsce wypadku
                      </p>
                      <p className="mt-1 truncate text-sm font-medium">
                        {report.incidentPlace || "N/A"}
                      </p>
                    </div>
                  </div>

                  {/* Employer */}
                  <div className="flex gap-3">
                    <FileText className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-muted-foreground text-xs font-medium uppercase">
                        Pracodawca
                      </p>
                      <p className="mt-1 truncate text-sm font-medium">
                        {report.employerName || "N/A"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Submitted Date */}
                <div className="text-muted-foreground mt-4 flex items-center justify-between border-t pt-4 text-xs">
                  <span>
                    ID: {report.referenceNumber ?? report.id.slice(0, 8)}
                  </span>
                  <span>Zgłoszono: {formatDate(report.createdAt)}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
