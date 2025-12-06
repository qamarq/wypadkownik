import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { db } from "@/db";
import { zusAccidentReport } from "@/db/schema";
import type { OpinionPdfData } from "@/lib/opinion-pdf";

import { GenerateReportAnalysisButton } from "./generate-report-analysis-button";
import { OpinionActions } from "./opinion-actions";
import { StatusButtons } from "./status-buttons";

const formatDate = (dateValue: Date | string | null): string => {
  if (dateValue === null) {
    return "Brak danych";
  }
  return new Date(dateValue).toLocaleDateString("pl-PL");
};

const formatDateWithTime = (dateValue: Date | string | null): string => {
  if (dateValue === null) {
    return "Brak danych";
  }
  return new Date(dateValue).toLocaleString("pl-PL");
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

export const getStatusLabel = (statusValue: string): string => {
  const labels: Record<string, string> = {
    draft: "Wersja robocza",
    submitted: "Do przejrzenia",
    reviewed: "Przejrzane",
    approved: "Zatwierdzone",
    rejected: "Odrzucone",
  };
  return labels[statusValue] ?? statusValue;
};

export default async function ReportDetailPage({
  params,
}: PageProps<"/zgloszenia/[id]">) {
  const { id } = await params;
  const reports = await db
    .select()
    .from(zusAccidentReport)
    .where(eq(zusAccidentReport.id, id))
    .limit(1);

  if (reports.length === 0) {
    notFound();
  }

  const report = reports[0];

  const opinionData: OpinionPdfData = {
    referenceNumber: report.referenceNumber ?? null,
    reportId: report.id,
    reporteeFirstName: report.reporteeFirstName,
    reporteeLastName: report.reporteeLastName,
    reporteeDateOfBirth: new Date(report.reporteeDateOfBirth).toISOString(),
    reporteePlaceOfBirth: report.reporteePlaceOfBirth,
    reporteeEmail: report.reporteeEmail ?? null,
    employerName: report.employerName,
    jobPosition: report.jobPosition,
    employmentType: report.employmentType ?? null,
    employmentStartDate:
      report.employmentStartDate === null
        ? null
        : new Date(report.employmentStartDate).toISOString(),
    incidentDate: new Date(report.incidentDate).toISOString(),
    incidentTime: report.incidentTime ?? null,
    incidentPlace: report.incidentPlace,
    incidentCity: report.incidentCity,
    incidentPostalCode: report.incidentPostalCode,
    incidentCountry: report.incidentCountry,
    incidentDescription: report.incidentDescription,
    causesDescription: report.causesDescription,
    consequencesDescription: report.consequencesDescription ?? null,
    reviewerDecision: report.reviewerDecision ?? null,
    reviewerNotes: report.reviewerNotes ?? null,
    reviewerEmail: report.reviewerEmail ?? null,
    reviewedAt:
      report.reviewedAt === null ? null : report.reviewedAt.toISOString(),
    createdAt: report.createdAt.toISOString(),
    updatedAt: report.updatedAt.toISOString(),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="mb-2 flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link
                href="/zgloszenia"
                className="text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Powrót do zgłoszeń
              </Link>
            </Button>
          </div>
          <h1 className="text-3xl font-bold">
            {report.reporteeFirstName} {report.reporteeLastName}
          </h1>
          <p className="text-muted-foreground mt-1">
            Identyfikator zgłoszenia: {report.referenceNumber ?? report.id}
          </p>
        </div>
        {report.status === "submitted" ? (
          <>
            <GenerateReportAnalysisButton report={report} />
            <StatusButtons reportId={report.id} />
          </>
        ) : (
          <OpinionActions report={opinionData} />
        )}
      </div>

      {/* Podsumowanie statusu */}
      <Card>
        <CardHeader>
          <CardTitle>Podsumowanie statusu</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <p className="text-muted-foreground text-sm">Status</p>
              <Badge variant={getStatusVariant(report.status)} className="mt-1">
                {getStatusLabel(report.status)}
              </Badge>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Utworzono</p>
              <p className="text-sm font-medium">
                {formatDateWithTime(report.createdAt)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">
                Ostatnia aktualizacja
              </p>
              <p className="text-sm font-medium">
                {formatDateWithTime(report.updatedAt)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Data wypadku</p>
              <p className="text-sm font-medium">
                {formatDate(report.incidentDate)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Dane poszkodowanego */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dane poszkodowanego</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Imię i nazwisko</p>
              <p className="font-medium">
                {report.reporteeFirstName} {report.reporteeLastName}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Data urodzenia</p>
              <p className="font-medium">
                {formatDate(report.reporteeDateOfBirth)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Miejsce urodzenia</p>
              <p className="font-medium">{report.reporteePlaceOfBirth}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Dokument tożsamości</p>
              <p className="font-medium">
                {report.reporteeIdDocumentType}:{" "}
                {report.reporteeIdDocumentNumber}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium">
                {report.reporteeEmail ?? "Brak danych"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Telefon</p>
              <p className="font-medium">
                {report.reporteePhoneNumber ?? "Brak danych"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Adres zamieszkania */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Adres zamieszkania</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Ulica</p>
              <p className="font-medium">{report.reporteeStreet}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Nr domu / lokalu</p>
              <p className="font-medium">
                {report.reporteeApartmentNumber ?? "Brak danych"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Miasto</p>
              <p className="font-medium">{report.reporteeCity}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Kod pocztowy</p>
              <p className="font-medium">{report.reporteePostalCode}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Kraj</p>
              <p className="font-medium">{report.reporteeCountry}</p>
            </div>
          </CardContent>
        </Card>

        {/* Dane zatrudnienia */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Dane zatrudnienia</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Nazwa pracodawcy</p>
              <p className="font-medium">{report.employerName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">NIP pracodawcy</p>
              <p className="font-medium">
                {report.employerNIP ?? "Brak danych"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Stanowisko</p>
              <p className="font-medium">{report.jobPosition}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Forma zatrudnienia</p>
              <p className="font-medium">
                {report.employmentType ?? "Brak danych"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Data rozpoczęcia</p>
              <p className="font-medium">
                {formatDate(report.employmentStartDate)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Adres miejsca pracy */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Adres miejsca pracy</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Miejsce wykonywania pracy</p>
              <p className="font-medium">{report.placeOfEmployment}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Ulica</p>
              <p className="font-medium">{report.employmentAddress}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Miasto</p>
              <p className="font-medium">{report.employmentCity}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Kod pocztowy</p>
              <p className="font-medium">{report.employmentPostalCode}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Kraj</p>
              <p className="font-medium">{report.employmentCountry}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Szczegóły zdarzenia */}
      <Card>
        <CardHeader>
          <CardTitle>Szczegóły zdarzenia</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-muted-foreground text-sm">Data wypadku</p>
              <p className="font-medium">{formatDate(report.incidentDate)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Godzina wypadku</p>
              <p className="font-medium">
                {report.incidentTime ?? "Brak danych"}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-muted-foreground text-sm">Miejsce wypadku</p>
              <p className="font-medium">
                {report.incidentPlace}, {report.incidentCity},{" "}
                {report.incidentPostalCode}, {report.incidentCountry}
              </p>
            </div>
          </div>

          <div>
            <p className="text-muted-foreground mb-2 text-sm">Opis sytuacji</p>
            <p className="bg-muted rounded p-3 text-sm">
              {report.situationDescription}
            </p>
          </div>

          <div>
            <p className="text-muted-foreground mb-2 text-sm">Opis zdarzenia</p>
            <p className="bg-muted rounded p-3 text-sm">
              {report.incidentDescription}
            </p>
          </div>

          <div>
            <p className="text-muted-foreground mb-2 text-sm">Opis przyczyn</p>
            <p className="bg-muted rounded p-3 text-sm">
              {report.causesDescription}
            </p>
          </div>

          {report.consequencesDescription !== null && (
            <div>
              <p className="text-muted-foreground mb-2 text-sm">Konsekwencje</p>
              <p className="bg-muted rounded p-3 text-sm">
                {report.consequencesDescription}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Informacje medyczne */}
      <Card>
        <CardHeader>
          <CardTitle>Informacje medyczne</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <p className="text-muted-foreground">Opis obrażeń</p>
            <p className="font-medium">
              {report.injuriesDescription ?? "Brak danych"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Placówka medyczna</p>
            <p className="font-medium">
              {report.treatmentFacility ?? "Brak danych"}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Data rozpoczęcia leczenia</p>
            <p className="font-medium">
              {formatDate(report.treatmentStartDate)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Lekarz prowadzący</p>
            <p className="font-medium">{report.doctorName ?? "Brak danych"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">
              Numer zwolnienia lekarskiego
            </p>
            <p className="font-medium">
              {report.medicalCertificateNumber ?? "Brak danych"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Analiza AI */}
      {report.chatbotAnalysis !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Analiza AI</CardTitle>
            <CardDescription>
              Analiza i sugestie wygenerowane przez chatbota
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground mb-2 text-sm">Analiza</p>
              <p className="bg-muted rounded p-3 text-sm">
                {report.chatbotAnalysis}
              </p>
            </div>
            {report.chatbotSuggestions !== null && (
              <div>
                <p className="text-muted-foreground mb-2 text-sm">Sugestie</p>
                <p className="bg-muted rounded p-3 text-sm">
                  {report.chatbotSuggestions}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Decyzja weryfikatora */}
      {report.reviewerDecision !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Decyzja weryfikatora</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Decyzja</p>
              <Badge
                variant={getStatusVariant(report.reviewerDecision)}
                className="mt-1"
              >
                {getStatusLabel(report.reviewerDecision)}
              </Badge>
            </div>
            {report.reviewerEmail !== null && (
              <div>
                <p className="text-muted-foreground">Zweryfikował(a)</p>
                <p className="font-medium">{report.reviewerEmail}</p>
              </div>
            )}
            {report.reviewedAt !== null && (
              <div>
                <p className="text-muted-foreground">Zweryfikowano</p>
                <p className="font-medium">
                  {formatDateWithTime(report.reviewedAt)}
                </p>
              </div>
            )}
            {report.reviewerNotes !== null && (
              <div>
                <p className="text-muted-foreground mb-2">
                  Notatki weryfikatora
                </p>
                <p className="bg-muted rounded p-3 text-sm">
                  {report.reviewerNotes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Notatki */}
      {report.notes !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Notatki</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="bg-muted rounded p-3 text-sm">{report.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
