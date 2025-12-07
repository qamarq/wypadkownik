import { ne } from "drizzle-orm";
import Link from "next/link";

import { db } from "@/db";
import { zusAccidentReport } from "@/db/schema";

export default async function ReportSidebarPage({
  params,
}: PageProps<"/zgloszenia/[id]">) {
  const { id: currentId } = await params;

  const reports = await db
    .select({
      id: zusAccidentReport.id,
      referenceNumber: zusAccidentReport.referenceNumber,
      reporteeFirstName: zusAccidentReport.reporteeFirstName,
      reporteeLastName: zusAccidentReport.reporteeLastName,
      createdAt: zusAccidentReport.createdAt,
      status: zusAccidentReport.status,
    })
    .from(zusAccidentReport)
    .where(ne(zusAccidentReport.id, currentId))
    .orderBy(zusAccidentReport.createdAt)
    .limit(20);

  return (
    <div className="space-y-4 py-4">
      <div className="space-y-2 px-4">
        <h3 className="text-muted-foreground text-sm font-semibold">
          Inne zgłoszenia
        </h3>
        <div className="space-y-1">
          {reports.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Brak innych zgłoszeń
            </p>
          ) : (
            reports.toReversed().map((report) => (
              <Link
                key={report.id}
                href={`/zgloszenia/${report.id}`}
                className="hover:bg-muted block rounded-[11px] bg-transparent px-3 py-2 text-sm transition-all duration-300"
              >
                <div className="text-muted-foreground text-xs font-medium">
                  {report.referenceNumber ?? "Bez numeru"}
                </div>
                <div className="text-sm">
                  {report.reporteeFirstName} {report.reporteeLastName}
                </div>
                <div className="text-muted-foreground text-xs">
                  {new Date(report.createdAt).toLocaleDateString("pl-PL")}
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
