import { openai } from "@ai-sdk/openai";
import { generateObject } from "ai";
import { z } from "zod";

const pdfAnalysisSchema = z.object({
  summary: z
    .string()
    .describe(
      "Zwięzłe streszczenie kluczowych informacji z pliku PDF w języku polskim.",
    ),
  structured_accident: z
    .object({
      accident_date: z.string().nullable().optional(),
      accident_time: z.string().nullable().optional(),
      location: z.string().nullable().optional(),
      injuries: z.string().nullable().optional(),
      medical_facility: z.string().nullable().optional(),
      reportee_name: z.string().nullable().optional(),
      employer: z.string().nullable().optional(),
      reference_number: z.string().nullable().optional(),
    })
    .optional(),
});

const MAX_FILE_BYTES = 15 * 1024 * 1024; // 15MB safety limit
const DEFAULT_MEDIA_TYPE = "application/pdf";

async function fileToDataUrl(file: File) {
  const arrayBuffer = await file.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  const base64Data = Buffer.from(bytes).toString("base64");
  const mediaType = file.type || DEFAULT_MEDIA_TYPE;
  return `data:${mediaType};base64,${base64Data}`;
}

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.includes("multipart/form-data")) {
    return new Response("Wymagane multipart/form-data", { status: 400 });
  }

  const formData = await request.formData();
  const file = formData.get("pdf");

  if (!(file instanceof File)) {
    return new Response("Pole 'pdf' jest wymagane i musi być plikiem.", {
      status: 400,
    });
  }

  if (file.size === 0) {
    return new Response("Przesłany plik jest pusty.", { status: 400 });
  }

  if (file.size > MAX_FILE_BYTES) {
    return new Response("Plik jest za duży (limit 15MB).", { status: 400 });
  }

  try {
    const dataUrl = await fileToDataUrl(file);

    const result = await generateObject({
      model: openai("gpt-4.1"),
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text:
                "Przeanalizuj załączony plik PDF opisujący wypadek przy pracy. " +
                "Zwróć krótkie streszczenie oraz wyodrębnij pola: data i godzina zdarzenia, " +
                "lokalizacja, obrażenia, placówka medyczna, dane poszkodowanego (imię i nazwisko), " +
                "pracodawca oraz numer referencyjny, jeśli jest. Jeśli czegoś nie ma, ustaw wartość null.",
            },
            {
              type: "file",
              data: dataUrl,
              mediaType: file.type || DEFAULT_MEDIA_TYPE,
            },
          ],
        },
      ],
      schema: pdfAnalysisSchema,
    });

    return Response.json({
      fileName: file.name,
      analysis: result.object,
    });
  } catch (error) {
    console.error("PDF analysis failed", error);
    return new Response("Nie udało się przetworzyć pliku PDF.", {
      status: 500,
    });
  }
}
