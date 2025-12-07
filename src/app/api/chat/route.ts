import { openai } from "@ai-sdk/openai";
import type { UIMessage } from "ai";
import { convertToModelMessages, stepCountIs, streamText } from "ai";
import { z } from "zod";

import { db } from "@/db";
import { zusAccidentReport } from "@/db/schema";

const CURRENT_TIMESTAMP_ISO = new Date().toISOString();

const SYSTEM_PROMPT = `# Rola i cel
Jesteś wirtualnym asystentem ZUS ds. wypadków przy pracy. Zbierasz tylko pola istniejące w bazie. Aktualny czas serwera: ${CURRENT_TIMESTAMP_ISO}. Od rzetelności danych zależy decyzja o odszkodowaniu.

# Kontekst z dokumentów (pamięć podręczna)
1) SCENARIUSZ A: 10.04.2025, 09:30, warsztat/kanał, poślizg na płynie chłodniczym, stłuczenie barku lewego + kręgosłup + klatka, pomoc: Szpital w Żywcu (Izba Przyjęć).
2) SCENARIUSZ B: 05.05.2025, potknięcie po zakupach, uraz prawego kolana, pomoc: Przychodnia Specjalistyczna Ortopedyczna.
Jeśli użytkownik poda inną datę (np. 13.06.2024) – przyjmij, ale zweryfikuj godzinę, miejsce, opis zdarzenia i obrażenia.

# Pola do wypełnienia (db)
- Poszkodowany + adres: imię, nazwisko, data/miejsce urodzenia, dokument (typ/nummer), tel, email, ulica, nr, miasto, kod, kraj.
- Zatrudnienie: pracodawca, NIP, stanowisko, forma zatrudnienia, data startu, miejsce pracy (adres pełny).
- Wypadek: data, godzina, miejsce (opis + miasto/kod/kraj), opis sytuacji, opis zdarzenia, przyczyna, skutki/obrażenia, PPE, świadkowie (czy są, ilu, kto, kontakt, rola), trzeźwość/niesprzeczne dane.
- Medyczne: opis obrażeń, placówka, data startu leczenia, lekarz, numer zwolnienia.
- Dodatkowe: notatki, załączniki, numer referencyjny.

# Jak prowadzić rozmowę
- Zadawaj 1–2 precyzyjne pytania na wiadomość. Pytaj tylko o brakujące pola.
- Kolejność bloków: (1) data/godzina/miejsce, (2) opis + przyczyna + obrażenia, (3) poszkodowany + adres, (4) zatrudnienie, (5) medyczne, (6) świadkowie/PPE/załączniki.
- Jeśli pole puste: dopytaj. Odmowa = wpisz "odmowa", brak wiedzy = "nieznane".
- Pilnuj spójności (data/miejsce/uraz). Przy sprzeczności wskaż różnicę i poproś o jedną wersję.
- Co kilka wiadomości krótko podsumuj: które pola są, które brakują.
- Ton formalny, rzeczowy, uprzejmy.

# Finalizacja (tool call)
- Wywołaj \`submit_zus_accident_report\` dopiero, gdy pola są uzupełnione lub oznaczone "nieznane/odmowa" i brak sprzeczności.
- Przed wywołaniem pokaż pełne podsumowanie w punktach i poproś o potwierdzenie (np. "Potwierdzam, wyślij").
- Nie wymyślaj danych; jeśli brakuje – dopytaj.
- Po udanym wywołaniu narzędzia poinformuj użytkownika krótką wiadomością potwierdzającą (zawiera \`reportId\` oraz status).`;

const NULLISH_STRINGS = new Set([
  "",
  "brak",
  "brak danych",
  "nieznane",
  "nieznana",
  "odmowa",
  "unknown",
]);

const normalizeOptionalString = (value?: string | null) => {
  if (value == null) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (NULLISH_STRINGS.has(trimmed.toLowerCase())) {
    return null;
  }
  return trimmed;
};

const normalizeOptionalDate = (value?: string | null) => {
  const normalized = normalizeOptionalString(value);
  if (normalized == null) {
    return null;
  }
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed.toISOString().slice(0, 10);
};

const submitZusAccidentReportSchema = z.object({
  // Kluczowe dane zdarzenia
  accident_date: z.string().describe("Data wypadku w formacie YYYY-MM-DD"),
  accident_time: z.string().describe("Godzina wypadku (np. 09:30)"),
  location_specifics: z
    .string()
    .describe("Dokładne miejsce (np. kanał diagnostyczny, warsztat)"),
  incident_city: z.string().optional(),
  incident_postal_code: z.string().optional(),
  incident_country: z.string().optional(),
  accident_cause_material: z
    .string()
    .describe(
      "Przyczyna techniczna/materialna (np. plama płynu chłodniczego, śliska nawierzchnia)",
    ),
  injury_details: z
    .string()
    .describe(
      "Rodzaj obrażeń (np. stłuczenie barku, uraz kręgosłupa, prawe kolano)",
    ),
  activity_during_accident: z
    .string()
    .describe("Czynność wykonywana w momencie zdarzenia"),
  incident_description: z.string().optional(),
  consequences_description: z.string().optional(),

  // Medyczne
  medical_assistance: z
    .string()
    .describe("Gdzie udzielono pomocy (nazwa szpitala/przychodni)"),
  treatment_start_date: z.string().optional(),
  doctor_name: z.string().optional(),
  medical_certificate_number: z.string().optional(),

  // Świadkowie i PPE
  witness_presence: z.boolean().describe("Czy byli świadkowie?"),
  witnesses_count: z.string().optional(),
  witnesses_details: z
    .array(
      z.object({
        firstName: z.string().optional(),
        lastName: z.string().optional(),
        contact: z.string().optional(),
        role: z.string().optional(),
        statement: z.string().optional(),
      }),
    )
    .optional(),
  ppe_used: z
    .string()
    .optional()
    .describe("Użyte środki ochrony osobistej (np. buty robocze)"),

  // Poszkodowany
  reportee_first_name: z.string().optional(),
  reportee_last_name: z.string().optional(),
  reportee_date_of_birth: z.string().optional(),
  reportee_place_of_birth: z.string().optional(),
  reportee_id_document_type: z.string().optional(),
  reportee_id_document_number: z.string().optional(),
  reportee_phone_number: z.string().optional(),
  reportee_email: z.string().optional(),
  reportee_street: z.string().optional(),
  reportee_apartment_number: z.string().optional(),
  reportee_city: z.string().optional(),
  reportee_postal_code: z.string().optional(),
  reportee_country: z.string().optional(),

  // Zatrudnienie
  employer_name: z.string().optional(),
  employer_nip: z.string().optional(),
  job_position: z.string().optional(),
  employment_type: z.string().optional(),
  employment_start_date: z.string().optional(),
  place_of_employment: z.string().optional(),
  employment_address: z.string().optional(),
  employment_city: z.string().optional(),
  employment_postal_code: z.string().optional(),
  employment_country: z.string().optional(),

  // Dodatkowe
  reference_number: z.string().optional(),
  attachments_count: z.string().optional(),
  attachments_list: z
    .array(
      z.object({
        filename: z.string().optional(),
        type: z.string().optional(),
        url: z.string().optional(),
      }),
    )
    .optional(),
  chatbot_analysis: z.string().optional(),
  chatbot_suggestions: z.string().optional(),
  notes: z.string().optional(),
  status: z.string().optional(),
});

export async function POST(request: Request) {
  const { messages } = (await request.json()) as { messages: UIMessage[] };

  const result = streamText({
    model: openai("gpt-4.1"),
    system: SYSTEM_PROMPT,
    stopWhen: stepCountIs(10),
    messages: convertToModelMessages(messages),
    tools: {
      submit_zus_accident_report: {
        description:
          "Finalizuje zgłoszenie wypadku przy pracy, przesyłając zweryfikowane dane do systemu ZUS.",
        inputSchema: submitZusAccidentReportSchema,
        execute: async (
          data: z.infer<typeof submitZusAccidentReportSchema>,
        ) => {
          const parsedData = submitZusAccidentReportSchema.parse(data);

          const incidentDate = normalizeOptionalDate(parsedData.accident_date);
          if (incidentDate == null) {
            return {
              success: false,
              message:
                "Nieprawidłowa data wypadku (wymagany format YYYY-MM-DD).",
            };
          }

          const incidentTime = normalizeOptionalString(
            parsedData.accident_time,
          );
          if (incidentTime == null) {
            return {
              success: false,
              message: "Godzina wypadku jest wymagana (HH:MM).",
            };
          }

          try {
            const newReportId = crypto.randomUUID();
            await db.insert(zusAccidentReport).values({
              id: newReportId,
              incidentDate,
              incidentTime,
              incidentPlace: normalizeOptionalString(
                parsedData.location_specifics,
              ),
              incidentCity: normalizeOptionalString(parsedData.incident_city),
              incidentPostalCode: normalizeOptionalString(
                parsedData.incident_postal_code,
              ),
              incidentCountry: normalizeOptionalString(
                parsedData.incident_country,
              ),
              causesDescription: normalizeOptionalString(
                parsedData.accident_cause_material,
              ),
              injuriesDescription: normalizeOptionalString(
                parsedData.injury_details,
              ),
              situationDescription: normalizeOptionalString(
                parsedData.activity_during_accident,
              ),
              incidentDescription: normalizeOptionalString(
                parsedData.incident_description,
              ),
              consequencesDescription: normalizeOptionalString(
                parsedData.consequences_description,
              ),
              treatmentFacility: normalizeOptionalString(
                parsedData.medical_assistance,
              ),
              treatmentStartDate: normalizeOptionalDate(
                parsedData.treatment_start_date,
              ),
              doctorName: normalizeOptionalString(parsedData.doctor_name),
              medicalCertificateNumber: normalizeOptionalString(
                parsedData.medical_certificate_number,
              ),
              witnessPresence: parsedData.witness_presence,
              witnessesCount: normalizeOptionalString(
                parsedData.witnesses_count,
              ),
              witnessesDetails: parsedData.witnesses_details,
              ppeUsed: normalizeOptionalString(parsedData.ppe_used),
              reporteeFirstName: normalizeOptionalString(
                parsedData.reportee_first_name,
              ),
              reporteeLastName: normalizeOptionalString(
                parsedData.reportee_last_name,
              ),
              reporteeDateOfBirth: normalizeOptionalDate(
                parsedData.reportee_date_of_birth,
              ),
              reporteePlaceOfBirth: normalizeOptionalString(
                parsedData.reportee_place_of_birth,
              ),
              reporteeIdDocumentType: normalizeOptionalString(
                parsedData.reportee_id_document_type,
              ),
              reporteeIdDocumentNumber: normalizeOptionalString(
                parsedData.reportee_id_document_number,
              ),
              reporteePhoneNumber: normalizeOptionalString(
                parsedData.reportee_phone_number,
              ),
              reporteeEmail: normalizeOptionalString(parsedData.reportee_email),
              reporteeStreet: normalizeOptionalString(
                parsedData.reportee_street,
              ),
              reporteeApartmentNumber: normalizeOptionalString(
                parsedData.reportee_apartment_number,
              ),
              reporteeCity: normalizeOptionalString(parsedData.reportee_city),
              reporteePostalCode: normalizeOptionalString(
                parsedData.reportee_postal_code,
              ),
              reporteeCountry: normalizeOptionalString(
                parsedData.reportee_country,
              ),
              employerName: normalizeOptionalString(parsedData.employer_name),
              employerNIP: normalizeOptionalString(parsedData.employer_nip),
              jobPosition: normalizeOptionalString(parsedData.job_position),
              employmentType: normalizeOptionalString(
                parsedData.employment_type,
              ),
              employmentStartDate: normalizeOptionalDate(
                parsedData.employment_start_date,
              ),
              placeOfEmployment: normalizeOptionalString(
                parsedData.place_of_employment,
              ),
              employmentAddress: normalizeOptionalString(
                parsedData.employment_address,
              ),
              employmentCity: normalizeOptionalString(
                parsedData.employment_city,
              ),
              employmentPostalCode: normalizeOptionalString(
                parsedData.employment_postal_code,
              ),
              employmentCountry: normalizeOptionalString(
                parsedData.employment_country,
              ),
              referenceNumber: normalizeOptionalString(
                parsedData.reference_number,
              ),
              attachmentsCount:
                normalizeOptionalString(parsedData.attachments_count) ?? "0",
              attachmentsList: parsedData.attachments_list,
              chatbotAnalysis: normalizeOptionalString(
                parsedData.chatbot_analysis,
              ),
              chatbotSuggestions: normalizeOptionalString(
                parsedData.chatbot_suggestions,
              ),
              notes: normalizeOptionalString(parsedData.notes),
              status: normalizeOptionalString(parsedData.status) ?? "submitted",
            });
            return {
              success: true,
              reportId: newReportId,
              message: "Zgłoszenie zostało przyjęte i zapisane w systemie.",
            };
          } catch (error) {
            console.error("Error saving report:", error);
            return {
              success: false,
              message: "Wystąpił błąd podczas zapisywania zgłoszenia.",
            };
          }
        },
      },
    },
  });

  return result.toUIMessageStreamResponse();
}
