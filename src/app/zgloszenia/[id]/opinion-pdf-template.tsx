"use client";

import type { Ref } from "react";

import type { ZusAccidentReport } from "@/db/schema";

const formatDatePl = (value: string | null): string => {
  if (value === null || value === "") {
    return "Brak danych";
  }
  return new Date(value).toLocaleDateString("pl-PL");
};

export function OpinionPdfTemplate({
  report,
  ref,
}: {
  report: ZusAccidentReport;
  ref: Ref<HTMLDivElement>;
}) {
  return (
    <div ref={ref} className="pdf-root">
      <style>{`
          .pdf-root {
            all: initial;
            width: 794px; /* ~A4 width at 96dpi */
            padding: 32px 40px;
            box-sizing: border-box;
            display: flex;
            flex-direction: column;
            gap: 18px;
          }
        `}</style>
      <div>
        <p>Znak sprawy: {report.referenceNumber ?? report.id}</p>
        <h2>
          <i>Opinia w sprawie kwalifikacji wypadku</i>
        </h2>
      </div>
      <div>
        Imię i nazwisko poszkodowanego:{" "}
        {`${report.reporteeFirstName} ${report.reporteeLastName}`.trim()}
      </div>
      <div>Kwestia do rozstrzygnięcia:</div>
      <br />
      <h4>
        Czy uznać zdarzenie z <u>{formatDatePl(report.incidentDate)}</u> r. za
        wypadek podczas:
      </h4>
      <ul>
        <li>
          wykonywania zwykłych czynności związanych z prowadzeniem pozarolniczej
          <br />
          działalności;
        </li>
        <s>
          <li>
            wykonywania zwykłych czynności związanych ze współpracą przy
            prowadzeniu <br />
            pozarolniczej działalności;
          </li>
          <li>
            wykonywania pracy na podstawie umowy uaktywniającej, o której mowa w
            <br />
            ustawie z dnia 4.02.2011 r. o opiece nad dziećmi w wieku do lat 3
          </li>
        </s>
      </ul>
      <br />
      <s>
        <h4>lub w drodze do lub z miejsca:</h4>
        <ul>
          <li>wykonywania pozarolniczej działalności;</li>
          <li>współpracy przy prowadzeniu pozarolniczej działalności;</li>
          <li>
            wykonywania pracy na podstawie umowy uaktywniającej, o której mowa w
            <br />
            ustawie o opiece nad dziećmi w wieku do lat 3
          </li>
        </ul>
      </s>
      <h4>Wniosek:</h4>
      <p>
        W oparciu o całość przedłożonej dokumentacji, proponuję <u>uznać</u>{" "}
        zdarzenie z {formatDatePl(report.incidentDate)} r. <br /> za wypadek
        podczas wykonywania zwykłych czynności związanych z prowadzeniem
        <br />
        pozarolniczej działalności.
      </p>
      <h4>Uzasadnienie:</h4>
      <p>
        Zgodnie z zaświadczeniem z Centralnej Ewidencji i Informacji o
        Działalności Gospodarczej <br /> prowadzi działalność gospodarczą z
        zakresu {report.jobPosition} w {report.employerName}. W dniu wypadku{" "}
        {formatDatePl(report.incidentDate)} r. <br />w {report.incidentPlace},{" "}
        {report.incidentCity}, {report.incidentCountry} nastąpiło wydarzenie{" "}
        {report.incidentDescription}.
      </p>
    </div>
  );
}
