"use server";

import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import type { SQL } from "drizzle-orm";
import { and, desc, eq, ilike } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";

import { db } from "@/db";
import { zusAccidentReport } from "@/db/schema";
import type { ZusAccidentReport } from "@/db/schema";
import { auth } from "@/lib/auth";
import { chatbotAnalysisSchema } from "@/lib/schemas";

const model = openai("gpt-4.1-mini");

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

export async function generateReportAnalysis(report: ZusAccidentReport) {
  const result = await generateObject({
    model,
    schema: chatbotAnalysisSchema,
    prompt: `
Przeanalizuj poniższe zgłoszenie o wypadku przy pracy i wygeneruj:

1. Analizę wniosku pod względem merytorycznym i przedstawionych faktów
2. Ocenę ryzyka przyjęcia wniosku oraz sugestie dla rozpatrującego wniosek

Wypadek przy pracy jest zdarzeniem nagłym, spowodowanym przez przyczynę zewnętrzną, która
doprowadziła do urazu lub śmierci, które nastąpiło w okresie ubezpieczenia wypadkowego, np.
z tytułu prowadzenia działalności pozarolniczej i podczas wykonywania zwykłych czynności z nią
związanych.
Abyśmy mogli uznać zdarzenie za wypadek przy pracy muszą wystąpić wszystkie powyżej
wymienione elementy.
Przez nagłość zdarzenia rozumiemy natychmiastowe ujawnienie się przyczyny zewnętrznej, która
wywołała określone skutki, lub działanie tej przyczyny przez pewien okres, ale nie dłużej niż przez
jedną dniówkę roboczą. Zdarzeniem nagłym może być, np. wybuch, upadek, zderzenie, porażenie
jak również hałas, działanie niskich lub wysokich temperatur albo promieniowania.
Zdarzeniem nagłym jest więc zarówno trwający kilka sekund kontakt dłoni stolarza z piłą tarczową,
jak i kilkugodzinne oddziaływanie na palacza kotłów centralnego ogrzewania tlenku węgla
(czadu).
O przyczynie zewnętrznej możemy mówić jeśli do urazu doszło w wyniku oddziaływania na
człowieka czynnika występującego poza jego organizmem. Do przyczyn zewnętrznych zdarzenia
możemy zaliczyć czynniki, które działając z zewnątrz spowodowały wypadek lub przyczyniły się do
jego powstania, np. działanie ruchomych lub ostrych elementów maszyn i urządzeń, energia
elektryczna, działanie ekstremalnych temperatur, substancje chemiczne powodujące zatrucie,
spadający przedmiot uderzający człowieka, działanie sił natury, nietypowe warunki w miejscu
pracy (np. śliska podłoga, porozrzucane przedmioty).
Między wypadkiem, a pracą musi zachodzić ścisły związek przyczynowy, czasowy, miejscowy
i funkcjonalny. Chronione z tytułu ubezpieczenia wypadkowego są te zdarzenia, do których doszło
podczas wykonywania zwykłych czynności związanych z prowadzeniem pozarolniczej działalności.
Urazem jest uszkodzenie tkanek ciała (np. skaleczenie, stłuczenie) lub narządów (np. zwichnięcie
kończyny, wstrząśnienie mózgu) człowieka wskutek działania czynnika zewnętrznego. 


UWAGA, JESLI COS JEST NIESPOJNE LUB NIE MA SENSU, NALEZY TO WSKAZAC W ANALIZIE I ODRUCIC JA.

shouldAccept - czy według twojej rekomendacji rozpatrujący wniosek powinien zatwierdzić ten wniosek jako wypadek przy pracy (true/false).
analysis - uzasadnienie decyzji i kluczowe insighty do wniosku, najważniejsze części analizy. skrótowy tekst do wyświetlenia w UI na max 300 znaków.

--- ZGŁOSZENIE (JSON) ---
${JSON.stringify(report, null, 2)}
--- KONIEC ---
`,
  });

  await db
    .update(zusAccidentReport)
    .set({ chatbotAnalysis: JSON.stringify(result.object) })
    .where(eq(zusAccidentReport.id, report.id));

  return result.object;
}
