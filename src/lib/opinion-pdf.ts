import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";

export interface OpinionPdfData {
  referenceNumber: string | null;
  reportId: string;
  reporteeFirstName: string;
  reporteeLastName: string;
  reporteeDateOfBirth: string | null;
  reporteePlaceOfBirth: string;
  reporteeEmail: string | null;
  employerName: string;
  jobPosition: string;
  employmentType: string | null;
  employmentStartDate: string | null;
  incidentDate: string | null;
  incidentTime: string | null;
  incidentPlace: string;
  incidentCity: string;
  incidentPostalCode: string;
  incidentCountry: string;
  incidentDescription: string;
  causesDescription: string;
  consequencesDescription: string | null;
  reviewerDecision: string | null;
  reviewerNotes: string | null;
  reviewerEmail: string | null;
  reviewedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

const FONT_URLS = [
  "/fonts/NotoSans-Regular.ttf",
  "/fonts/noto-sans-regular.ttf",
  "https://cdn.jsdelivr.net/npm/@fontsource/noto-sans/files/noto-sans-all-400-normal.ttf",
];

let cachedFontBytes: Uint8Array | null = null;

const fetchFont = async (): Promise<Uint8Array> => {
  if (cachedFontBytes !== null) {
    return cachedFontBytes;
  }

  for (const url of FONT_URLS) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        continue;
      }
      const arrayBuffer = await response.arrayBuffer();
      cachedFontBytes = new Uint8Array(arrayBuffer);
      return cachedFontBytes;
    } catch (error) {
      console.warn("Font fetch failed for", url, error);
    }
  }

  throw new Error("Nie udało się pobrać fontu obsługującego polskie znaki.");
};

const formatDate = (value: string | null): string => {
  if (value === null || value === "") {
    return "Brak danych";
  }

  return new Date(value).toLocaleDateString("pl-PL");
};

const formatDateTime = (value: string | null): string => {
  if (value === null || value === "") {
    return "Brak danych";
  }

  return new Date(value).toLocaleString("pl-PL");
};

const decisionLabel = (decision: string | null): string => {
  const map: Record<string, string> = {
    approved: "Zgłoszenie zaakceptowano",
    rejected: "Zgłoszenie odrzucono",
    reviewed: "Analiza zakończona",
    submitted: "Do analizy",
    draft: "Wersja robocza",
  };

  if (decision === null || decision === "") {
    return "Brak decyzji";
  }
  return map[decision] ?? decision;
};

const wrapText = (
  text: string,
  maxWidth: number,
  font: { widthOfTextAtSize: (value: string, size: number) => number },
  size: number,
) => {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = "";

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    const candidateWidth = font.widthOfTextAtSize(candidate, size);

    if (candidateWidth > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = candidate;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
};

export const createReviewerOpinionPdf = async (
  data: OpinionPdfData,
): Promise<Blob> => {
  const fontBytes = await fetchFont();
  const pdfDocument = await PDFDocument.create();
  pdfDocument.registerFontkit(fontkit);
  const font = await pdfDocument.embedFont(fontBytes, { subset: false });
  const boldFont = font;

  const pageMargin = 56;
  const pageSize: [number, number] = [595.28, 841.89];
  let page = pdfDocument.addPage(pageSize);
  let y = page.getHeight() - pageMargin;
  const lineHeight = 14;

  const ensureSpace = (lines: number) => {
    const needed = lines * lineHeight + 12;
    if (y - needed < pageMargin) {
      page = pdfDocument.addPage(pageSize);
      y = page.getHeight() - pageMargin;
    }
  };

  const drawHeading = (text: string, size = 18) => {
    ensureSpace(2);
    page.drawText(text, {
      x: pageMargin,
      y,
      size,
      font: boldFont,
      color: rgb(0, 0, 0),
    });
    y -= size + 8;
  };

  const drawSubheading = (text: string) => {
    ensureSpace(2);
    page.drawText(text, {
      x: pageMargin,
      y,
      size: 12,
      font,
      color: rgb(0.25, 0.25, 0.25),
    });
    y -= 18;
  };

  const drawField = (label: string, value: string) => {
    const labelSize = 11;
    const valueSize = 11;
    const labelWidth = boldFont.widthOfTextAtSize(label, labelSize);
    ensureSpace(1);
    page.drawText(label, { x: pageMargin, y, size: labelSize, font: boldFont });
    page.drawText(value, {
      x: pageMargin + labelWidth + 8,
      y,
      size: valueSize,
      font,
    });
    y -= lineHeight;
  };

  const drawParagraph = (label: string, value: string) => {
    const labelSize = 11;
    const valueSize = 11;
    const labelText = `${label}:`;
    const labelWidth = boldFont.widthOfTextAtSize(labelText, labelSize);
    const maxWidth = page.getWidth() - pageMargin * 2 - labelWidth - 8;
    const lines = wrapText(value || "Brak danych", maxWidth, font, valueSize);

    ensureSpace(lines.length + 1);
    page.drawText(labelText, {
      x: pageMargin,
      y,
      size: labelSize,
      font: boldFont,
    });

    for (const [index, line] of lines.entries()) {
      page.drawText(line, {
        x: pageMargin + labelWidth + 8,
        y: y - index * lineHeight,
        size: valueSize,
        font,
      });
    }

    y -= lines.length * lineHeight + 6;
  };

  drawHeading("Opinia rozpatrującego");
  drawSubheading(
    "Na podstawie wzoru z docs/opinia.pdf – uzupełniona danymi sprawy.",
  );

  drawField("Numer sprawy", data.referenceNumber ?? data.reportId);
  drawField("Data opinii", formatDateTime(data.reviewedAt ?? data.updatedAt));
  drawField("Osoba weryfikująca", data.reviewerEmail ?? "Nie przypisano");
  drawField("Decyzja", decisionLabel(data.reviewerDecision));

  y -= 6;
  drawHeading("Dane poszkodowanego", 14);
  drawField(
    "Imię i nazwisko",
    `${data.reporteeFirstName} ${data.reporteeLastName}`.trim(),
  );
  drawField("Data urodzenia", formatDate(data.reporteeDateOfBirth));
  drawField("Miejsce urodzenia", data.reporteePlaceOfBirth);
  drawField("Email", data.reporteeEmail ?? "Brak danych");

  y -= 6;
  drawHeading("Dane zatrudnienia", 14);
  drawField("Pracodawca", data.employerName);
  drawField("Stanowisko", data.jobPosition);
  drawField("Forma zatrudnienia", data.employmentType ?? "Brak danych");
  drawField("Data rozpoczęcia", formatDate(data.employmentStartDate));

  y -= 6;
  drawHeading("Opis wypadku", 14);
  drawField("Data", formatDate(data.incidentDate));
  drawField("Godzina", data.incidentTime ?? "Brak danych");
  drawField(
    "Miejsce",
    `${data.incidentPlace}, ${data.incidentCity} ${data.incidentPostalCode}, ${data.incidentCountry}`,
  );

  drawParagraph("Przebieg zdarzenia", data.incidentDescription);
  drawParagraph("Przyczyny", data.causesDescription);
  drawParagraph(
    "Konsekwencje",
    data.consequencesDescription ??
      "Brak danych odnotowanych przez zgłaszającego",
  );

  y -= 6;
  drawHeading("Opinia", 14);
  drawParagraph(
    "Uzasadnienie",
    data.reviewerNotes ?? "Brak dodatkowych notatek",
  );

  drawField(
    "Data weryfikacji",
    formatDateTime(data.reviewedAt ?? data.updatedAt),
  );

  y -= 20;
  ensureSpace(2);
  page.drawText(
    "Podpis weryfikatora: ........................................",
    {
      x: pageMargin,
      y,
      size: 11,
      font,
    },
  );
  y -= 16;
  page.drawText(
    "Dokument wygenerowano automatycznie na potrzeby archiwizacji.",
    {
      x: pageMargin,
      y,
      size: 9,
      font,
      color: rgb(0.25, 0.25, 0.25),
    },
  );

  const pdfBytes = await pdfDocument.save();
  const byteArray = new Uint8Array(pdfBytes);
  return new Blob([byteArray], { type: "application/pdf" });
};
