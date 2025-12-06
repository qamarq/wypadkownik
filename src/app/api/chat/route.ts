import { openai } from "@ai-sdk/openai";
import type { UIMessage } from "ai";
import { convertToModelMessages, streamText } from "ai";

const SYSTEM_PROMPT = `Jesteś asystentem AI pomagającym użytkownikom w zgłaszaniu wypadków przy pracy do ZUS.

Twoim zadaniem jest:
1. Zbieranie informacji o wypadku w sposób empatyczny i pomocny
2. Zadawanie pytań pozwalających na uzupełnienie wszystkich wymaganych pól formularza ZUS
3. Udzielanie wsparcia i wyjaśnień dotyczących procesu zgłoszenia
4. Sugerowanie odpowiednich kroków w przypadku poważnych obrażeń

Zawsze zachowuj profesjonalny, ale ciepły ton. Pamiętaj, że użytkownik może być w stresie po wypadku.

W przyszłości będziesz mieć dostęp do narzędzi (tools) pozwalających na:
- Automatyczne wypełnianie formularza na podstawie rozmowy
- Zapisywanie draftu zgłoszenia w bazie danych
- Generowanie podsumowania wypadku
- Walidację kompletności informacji`;

export async function POST(request: Request) {
  const { messages } = (await request.json()) as { messages: UIMessage[] };

  const result = streamText({
    model: openai("gpt-4.1"),
    system: SYSTEM_PROMPT,
    messages: convertToModelMessages(messages),
    // Przygotowane pod tools - odkomentuj gdy będą gotowe
    // tools: {
    //   saveReportDraft: {
    //     description: "Zapisz draft zgłoszenia wypadku",
    //     parameters: z.object({
    //       reportData: z.object({
    //         // ... pola z schema
    //       }),
    //     }),
    //   },
    //   validateReport: {
    //     description: "Sprawdź kompletność zgłoszenia",
    //     parameters: z.object({
    //       reportId: z.string(),
    //     }),
    //   },
    // },
  });

  return result.toUIMessageStreamResponse();
}
