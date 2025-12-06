"use server";

import type { SQL } from "drizzle-orm";
import { and, desc, eq, ilike } from "drizzle-orm";

import { db } from "@/db";
import { zusAccidentReport } from "@/db/schema";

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
