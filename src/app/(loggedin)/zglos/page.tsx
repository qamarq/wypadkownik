"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { toast } from "sonner";

import { ChatShell } from "@/app/(loggedin)/zglos/chat-shell";

export default function ZglosPage() {
  const [input, setInput] = React.useState("");
  const [isUploading, setIsUploading] = React.useState(false);
  const router = useRouter();

  const startConversation = (message: string) => {
    if (!message.trim()) {
      return;
    }

    const newChatId = crypto.randomUUID();

    try {
      const storageKey = `chat:init:${newChatId}`;
      window.localStorage.setItem(storageKey, message);
    } catch (error) {
      console.error("Nie udało się zapisać wiadomości startowej", error);
    }

    router.push(`/zglos/${newChatId}`);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    startConversation(input);
  };

  const handleFileUpload = async (file: File) => {
    if (isUploading) {
      return;
    }
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch("/api/chat/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const message = await response.text();
        throw new Error(message || "Upload failed");
      }

      const payload = (await response.json()) as {
        fileName: string;
        analysis: {
          summary: string;
          structured_accident?: Record<string, string | null | undefined>;
        };
      };

      const cleanedStructured = Object.fromEntries(
        Object.entries(payload.analysis.structured_accident ?? {}).flatMap(
          ([key, value]) => {
            if (typeof value !== "string") {
              return [] as [string, string][];
            }
            const trimmed = value.trim();
            if (trimmed.length === 0) {
              return [] as [string, string][];
            }
            return [[key, trimmed]] as [string, string][];
          },
        ),
      );

      const autoPrompt = [
        "Automatyczny odczyt danych z załączonego PDF.",
        "Użyj tych informacji do wypełnienia zgłoszenia wypadku (narzędzie submit_zus_accident_report).",
        "Jeśli brakuje pól — najpierw dopytaj, ale gdy dane wyglądają na kompletne, wywołaj narzędzie bez pytania.",
        payload.analysis.summary
          ? `Streszczenie: ${payload.analysis.summary}`
          : null,
        Object.keys(cleanedStructured).length > 0
          ? `Dane z pliku (JSON):\n${JSON.stringify(cleanedStructured, null, 2)}`
          : null,
      ]
        .filter(Boolean)
        .join("\n\n");

      startConversation(autoPrompt);
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Nieznany błąd przetwarzania";
      toast.error(`Nie udało się przeanalizować PDF: ${reason}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleQuickStart = (message: string) => {
    setInput(message);
    startConversation(message);
  };

  const quickStarts = [
    "Uległem wypadkowi w pracy i mam obrażenia",
    "Byłem świadkiem wypadku kolegi na hali",
    "Doszło do poślizgnięcia na mokrej podłodze",
    "Upadłem z drabiny podczas pracy",
  ];

  return (
    <ChatShell
      input={input}
      onInputChange={setInput}
      onSubmit={handleSubmit}
      submitDisabled={!input.trim() || isUploading}
      onFileUpload={handleFileUpload}
      uploadDisabled={isUploading}
      helperText={
        isUploading
          ? "Przetwarzam załączony PDF i przygotowuję czat..."
          : undefined
      }
    >
      <div className="flex h-full items-center justify-center">
        <div className="text-center text-gray-500">
          <h2 className="mb-2 text-2xl font-semibold">Nowe zgłoszenie</h2>
          <p>Rozpocznij rozmowę, aby zgłosić wypadek przy pracy</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {quickStarts.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => {
                  handleQuickStart(option);
                }}
                className="rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-600 shadow-sm transition hover:border-gray-300 hover:bg-gray-50"
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </div>
    </ChatShell>
  );
}
