"use server";

import type { SQL } from "drizzle-orm";
import { and, desc, eq, ilike } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { zusAccidentReport } from "@/db/schema";
import { auth } from "@/lib/auth";

interface FilterParameters {
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
}

export async function getReports(filters: FilterParameters) {
  const { status, search, limit = 50, offset = 0 } = filters;

  const conditions: SQL[] = [];

  if (status !== undefined && status !== "all") {
    conditions.push(eq(zusAccidentReport.status, status));
  }

  if (search !== undefined) {
    conditions.push(ilike(zusAccidentReport.reporteeFirstName, `%${search}%`));
  }

  try {
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const reports = await db
      .select()
      .from(zusAccidentReport)
      .where(whereClause)
      .orderBy(desc(zusAccidentReport.createdAt))
      .limit(limit)
      .offset(offset);

    const totalResult = await db
      .select()
      .from(zusAccidentReport)
      .where(whereClause);

    return {
      reports,
      total: totalResult.length,
      hasMore: offset + limit < totalResult.length,
    };
  } catch (error) {
    console.error("Error fetching reports:", error);
    throw new Error("Failed to fetch reports");
  }
}

export async function getReportById(id: string) {
  try {
    const report = await db
      .select()
      .from(zusAccidentReport)
      .where(eq(zusAccidentReport.id, id))
      .limit(1);

    return report[0] ?? null;
  } catch (error) {
    console.error("Error fetching report:", error);
    throw new Error("Failed to fetch report");
  }
}

export async function updateDecision({
  reportId,
  approved,
}: {
  reportId: string;
  approved: boolean;
}) {
  const actingSession = await auth.api.getSession({
    headers: await headers(),
  });

  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (actingSession?.user?.role !== "admin") {
    throw new Error("Brak uprawnień");
  }

  const status = approved ? "approved" : "rejected";

  await db
    .update(zusAccidentReport)
    .set({
      reviewerDecision: status,
      status,
      reviewedAt: new Date(),
      reviewerId: actingSession.user.id,
      reviewerEmail: actingSession.user.email,
    })
    .where(eq(zusAccidentReport.id, reportId));

  revalidatePath(`/zgloszenia/${reportId}`);
  revalidatePath("/zgloszenia");
}
