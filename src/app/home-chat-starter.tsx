"use client";

import { useRouter } from "next/navigation";
import React from "react";
import { toast } from "sonner";

import { ChatInputForm } from "@/app/(loggedin)/zglos/chat-input-form";

function HomeChatStarter() {
  const router = useRouter();
  const [input, setInput] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);

  const handleFileUpload = async (file: File) => {
    if (isSubmitting || isUploading) {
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

      const chatId = crypto.randomUUID();
      const storageKey = `chat:init:${chatId}`;
      try {
        window.localStorage.setItem(storageKey, autoPrompt);
      } catch {
        // best effort
      }
      router.push(`/zglos/${chatId}`);
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Nieznany błąd przetwarzania";
      toast.error(`Nie udało się przeanalizować PDF: ${reason}`);
    } finally {
      setIsUploading(false);
      setIsSubmitting(false);
    }
  };

  return (
    <ChatInputForm
      input={input}
      onInputChange={setInput}
      onSubmit={(event) => {
        event.preventDefault();
        const trimmed = input.trim();
        if (!trimmed || isSubmitting) {
          return;
        }
        setIsSubmitting(true);
        const chatId = crypto.randomUUID();
        const storageKey = `chat:init:${chatId}`;
        try {
          window.localStorage.setItem(storageKey, trimmed);
        } catch {
          // best effort
        }
        router.push(`/zglos/${chatId}`);
      }}
      submitDisabled={!input.trim() || isSubmitting || isUploading}
      helperText={
        isUploading
          ? "Przetwarzam załączony PDF i przekieruję Cię do czatu..."
          : "Zacznij rozmowę tutaj – przeniesiemy Cię do czatu zgłoszenia."
      }
      onFileUpload={handleFileUpload}
      uploadDisabled={isSubmitting || isUploading}
    />
  );
}

export { HomeChatStarter };
