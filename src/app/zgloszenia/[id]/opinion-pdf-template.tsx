"use client";

import type { ReactNode, Ref } from "react";

import type { ZusAccidentReport } from "@/db/schema";
import { chatbotAnalysisSchema } from "@/lib/schemas";

const formatDatePl = (value: string | Date | null): string => {
  if (value === null || value === "") {
    return "Brak danych";
  }
  return new Date(value).toLocaleDateString("pl-PL");
};

function StrikeThrough({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        backgroundImage: `linear-gradient(transparent 48%, #000 48%, #000 50%, transparent 50%)`,
        backgroundRepeat: "repeat",
        backgroundSize: "100% 100%",
      }}
    >
      {children}
    </span>
  );
}

function ListItem({ children }: { children: ReactNode }) {
  return (
    <div>
      — <span>{children}</span>
    </div>
  );
}

export function OpinionPdfTemplate({
  report,
  ref,
}: {
  report: ZusAccidentReport;
  ref: Ref<HTMLDivElement>;
}) {
  const chatbotAnalysis = chatbotAnalysisSchema.parse(
    JSON.parse(report.chatbotAnalysis ?? ""),
  );

  return (
    <div
      ref={ref}
      className="pdf-root"
      style={{
        width: "794px",
        padding: "32px 40px",
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        gap: "18px",
      }}
    >
      <div>
        <p style={{ margin: 0 }}>
          Znak sprawy: {report.referenceNumber ?? report.id}
        </p>
        <h2 style={{ textAlign: "center", margin: "10px 0" }}>
          <i>Opinia w sprawie kwalifikacji wypadku</i>
        </h2>
      </div>
      <div>
        Imię i nazwisko poszkodowanego:{" "}
        {[report.reporteeFirstName, report.reporteeLastName]
          .filter(Boolean)
          .join(" ")}
      </div>
      <div>Kwestia do rozstrzygnięcia:</div>
      <br />
      <h4 style={{ margin: "10px 0" }}>
        Czy uznać zdarzenie z{" "}
        <u style={{ textDecoration: "underline" }}>
          {formatDatePl(report.incidentDate)}
        </u>{" "}
        r. za wypadek podczas:
      </h4>
      <ul style={{ margin: "10px 0", paddingLeft: "20px" }}>
        <ListItem>
          wykonywania zwykłych czynności związanych z prowadzeniem pozarolniczej
          działalności;
        </ListItem>
        <ListItem>
          <StrikeThrough>
            wykonywania zwykłych czynności związanych ze współpracą przy
            prowadzeniu pozarolniczej działalności;
          </StrikeThrough>
        </ListItem>
        <ListItem>
          <StrikeThrough>
            wykonywania pracy na podstawie umowy uaktywniającej, o której mowa w
            ustawie z dnia 4.02.2011 r. o opiece nad dziećmi w wieku do lat 3
          </StrikeThrough>
        </ListItem>
      </ul>
      <br />
      <div>
        <h4 style={{ margin: "10px 0" }}>lub w drodze do lub z miejsca:</h4>
        <ul style={{ margin: "10px 0", paddingLeft: "20px" }}>
          <ListItem>
            <StrikeThrough>
              wykonywania pozarolniczej działalności;
            </StrikeThrough>
          </ListItem>
          <ListItem>
            <StrikeThrough>
              współpracy przy prowadzeniu pozarolniczej działalności
            </StrikeThrough>
          </ListItem>
          <ListItem>
            <StrikeThrough>
              wykonywania pracy na podstawie umowy uaktywniającej, o której mowa
              w ustawie o opiece nad dziećmi w wieku do lat 3
            </StrikeThrough>
          </ListItem>
        </ul>
      </div>
      <h4 style={{ margin: "10px 0" }}>Wniosek:</h4>
      <p style={{ margin: "10px 0", lineHeight: 1.5 }}>
        W oparciu o całość przedłożonej dokumentacji, proponuję{" "}
        <u style={{ textDecoration: "underline" }}>
          {chatbotAnalysis.shouldAccept ? "" : "nie "}uznać
        </u>{" "}
        zdarzenie z {formatDatePl(report.incidentDate)} r. <br /> za wypadek
        podczas wykonywania zwykłych czynności związanych z prowadzeniem
        <br />
        pozarolniczej działalności.
      </p>
      <h4 style={{ margin: "10px 0" }}>Uzasadnienie:</h4>
      <p style={{ margin: "10px 0", lineHeight: 1.5 }}>
        Zgodnie z zaświadczeniem z Centralnej Ewidencji i Informacji o
        Działalności Gospodarczej <br /> prowadzi działalność gospodarczą z
        zakresu {report.jobPosition} w {report.employerName}. W dniu wypadku{" "}
        {formatDatePl(report.incidentDate)} r. <br />w {report.incidentPlace},{" "}
        {report.incidentCity}, {report.incidentCountry} nastąpiło wydarzenie{" "}
        {report.incidentDescription}. {report.reviewerNotes}
      </p>
      <br />

      <div>
        <p style={{ margin: "4px 0 2px 10px" }}>
          {formatDatePl(new Date())}, {report.reviewerEmail}
        </p>
        <br />
        <small
          style={{
            border: "1px transparent",
            padding: "2px",
            borderTop: "1px dotted black",
          }}
        >
          (data, podpis i pieczęć osoby opracowującej)
        </small>
      </div>
    </div>
  );
}
