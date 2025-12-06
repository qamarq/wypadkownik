import { eq } from "drizzle-orm";
import { ArrowLeft, Download, Printer } from "lucide-react";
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

const formatDate = (dateValue: Date | string | null): string => {
  if (dateValue === null) {
    return "N/A";
  }
  return new Date(dateValue).toLocaleDateString("pl-PL");
};

const formatDateWithTime = (dateValue: Date | string | null): string => {
  if (dateValue === null) {
    return "N/A";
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

interface DetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ReportDetailPage({ params }: DetailPageProps) {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="mb-2 flex items-center gap-4">
            <Link
              href="/zgloszenia"
              className="text-muted-foreground hover:text-foreground"
            >
              <Button variant="ghost" size="sm">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Powrót do zgłoszeń
              </Button>
            </Link>
          </div>
          <h1 className="text-3xl font-bold">
            {report.reporteeFirstName} {report.reporteeLastName}
          </h1>
          <p className="text-muted-foreground mt-1">
            Identyfikator zgłoszenia: {report.referenceNumber ?? report.id}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Printer className="mr-2 h-4 w-4" />
            Drukuj
          </Button>
          <Button variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Pobierz
          </Button>
        </div>
      </div>

      {/* Status Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Status Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <div>
              <p className="text-muted-foreground text-sm">Status</p>
              <Badge variant={getStatusVariant(report.status)} className="mt-1">
                {report.status}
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
              <p className="text-muted-foreground text-sm">Incident Date</p>
              <p className="text-sm font-medium">
                {formatDate(report.incidentDate)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Reportee Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Reportee Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Full Name</p>
              <p className="font-medium">
                {report.reporteeFirstName} {report.reporteeLastName}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Date of Birth</p>
              <p className="font-medium">
                {formatDate(report.reporteeDateOfBirth)}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Place of Birth</p>
              <p className="font-medium">{report.reporteePlaceOfBirth}</p>
            </div>
            <div>
              <p className="text-muted-foreground">ID Document</p>
              <p className="font-medium">
                {report.reporteeIdDocumentType}:{" "}
                {report.reporteeIdDocumentNumber}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Email</p>
              <p className="font-medium">{report.reporteeEmail ?? "N/A"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Phone</p>
              <p className="font-medium">
                {report.reporteePhoneNumber ?? "N/A"}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Reportee Address */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Residential Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Street</p>
              <p className="font-medium">{report.reporteeStreet}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Apartment/Building</p>
              <p className="font-medium">
                {report.reporteeApartmentNumber ?? "N/A"}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">City</p>
              <p className="font-medium">{report.reporteeCity}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Postal Code</p>
              <p className="font-medium">{report.reporteePostalCode}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Country</p>
              <p className="font-medium">{report.reporteeCountry}</p>
            </div>
          </CardContent>
        </Card>

        {/* Employment Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Employment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Employer Name</p>
              <p className="font-medium">{report.employerName}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Employer NIP</p>
              <p className="font-medium">{report.employerNIP ?? "N/A"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Job Position</p>
              <p className="font-medium">{report.jobPosition}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Employment Type</p>
              <p className="font-medium">{report.employmentType ?? "N/A"}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Employment Start Date</p>
              <p className="font-medium">
                {formatDate(report.employmentStartDate)}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Workplace Address */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Workplace Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Place of Employment</p>
              <p className="font-medium">{report.placeOfEmployment}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Street</p>
              <p className="font-medium">{report.employmentAddress}</p>
            </div>
            <div>
              <p className="text-muted-foreground">City</p>
              <p className="font-medium">{report.employmentCity}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Postal Code</p>
              <p className="font-medium">{report.employmentPostalCode}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Country</p>
              <p className="font-medium">{report.employmentCountry}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Incident Details */}
      <Card>
        <CardHeader>
          <CardTitle>Incident Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-muted-foreground text-sm">Incident Date</p>
              <p className="font-medium">{formatDate(report.incidentDate)}</p>
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Incident Time</p>
              <p className="font-medium">{report.incidentTime ?? "N/A"}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-muted-foreground text-sm">Incident Place</p>
              <p className="font-medium">
                {report.incidentPlace}, {report.incidentCity},{" "}
                {report.incidentPostalCode}, {report.incidentCountry}
              </p>
            </div>
          </div>

          <div>
            <p className="text-muted-foreground mb-2 text-sm">
              Situation Description
            </p>
            <p className="bg-muted rounded p-3 text-sm">
              {report.situationDescription}
            </p>
          </div>

          <div>
            <p className="text-muted-foreground mb-2 text-sm">
              Incident Description
            </p>
            <p className="bg-muted rounded p-3 text-sm">
              {report.incidentDescription}
            </p>
          </div>

          <div>
            <p className="text-muted-foreground mb-2 text-sm">
              Causes Description
            </p>
            <p className="bg-muted rounded p-3 text-sm">
              {report.causesDescription}
            </p>
          </div>

          {report.consequencesDescription !== null && (
            <div>
              <p className="text-muted-foreground mb-2 text-sm">Consequences</p>
              <p className="bg-muted rounded p-3 text-sm">
                {report.consequencesDescription}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Medical Information */}
      <Card>
        <CardHeader>
          <CardTitle>Medical Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div>
            <p className="text-muted-foreground">Injuries Description</p>
            <p className="font-medium">{report.injuriesDescription ?? "N/A"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Treatment Facility</p>
            <p className="font-medium">{report.treatmentFacility ?? "N/A"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Treatment Start Date</p>
            <p className="font-medium">
              {formatDate(report.treatmentStartDate)}
            </p>
          </div>
          <div>
            <p className="text-muted-foreground">Doctor Name</p>
            <p className="font-medium">{report.doctorName ?? "N/A"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Medical Certificate Number</p>
            <p className="font-medium">
              {report.medicalCertificateNumber ?? "N/A"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* AI Analysis */}
      {report.chatbotAnalysis !== null && (
        <Card>
          <CardHeader>
            <CardTitle>AI Analysis</CardTitle>
            <CardDescription>
              Chatbot generated analysis and suggestions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-muted-foreground mb-2 text-sm">Analysis</p>
              <p className="bg-muted rounded p-3 text-sm">
                {report.chatbotAnalysis}
              </p>
            </div>
            {report.chatbotSuggestions !== null && (
              <div>
                <p className="text-muted-foreground mb-2 text-sm">
                  Suggestions
                </p>
                <p className="bg-muted rounded p-3 text-sm">
                  {report.chatbotSuggestions}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Reviewer Decision */}
      {report.reviewerDecision !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Reviewer Decision</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div>
              <p className="text-muted-foreground">Decision</p>
              <Badge
                variant={getStatusVariant(report.reviewerDecision)}
                className="mt-1"
              >
                {report.reviewerDecision}
              </Badge>
            </div>
            {report.reviewerEmail !== null && (
              <div>
                <p className="text-muted-foreground">Reviewed By</p>
                <p className="font-medium">{report.reviewerEmail}</p>
              </div>
            )}
            {report.reviewedAt !== null && (
              <div>
                <p className="text-muted-foreground">Reviewed At</p>
                <p className="font-medium">
                  {formatDateWithTime(report.reviewedAt)}
                </p>
              </div>
            )}
            {report.reviewerNotes !== null && (
              <div>
                <p className="text-muted-foreground mb-2">Reviewer Notes</p>
                <p className="bg-muted rounded p-3 text-sm">
                  {report.reviewerNotes}
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* General Notes */}
      {report.notes !== null && (
        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="bg-muted rounded p-3 text-sm">{report.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
