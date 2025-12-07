"use client";

import { useChat } from "@ai-sdk/react";
import { AnimatePresence, motion } from "framer-motion";
import { useParams } from "next/navigation";
import React from "react";
import { toast } from "sonner";

import { ChatShell } from "@/app/(loggedin)/zglos/chat-shell";
import {
  Message,
  MessageAvatar,
  MessageContent,
} from "@/components/ui/message";
import { ResponseMarkdown } from "@/components/ui/response";
import { ShimmeringText } from "@/components/ui/shimmering-text";

export default function ChatPage() {
  const parameters = useParams();
  const chatId = parameters.id as string;
  const hasSentInitial = React.useRef(false);
  const [phraseIndex, setPhraseIndex] = React.useState(0);
  const [isAwaitingAssistant, setIsAwaitingAssistant] = React.useState(false);
  const [isUploading, setIsUploading] = React.useState(false);
  const bottomRef = React.useRef<HTMLDivElement | null>(null);

  const [input, setInput] = React.useState("");
  const { messages, sendMessage, setMessages } = useChat({
    id: chatId,
  });

  const phrases = React.useMemo(
    () => [
      "Agent myśli...",
      "Przetwarzanie twojego zapytania...",
      "Analizowanie danych...",
      "Generowanie odpowiedzi...",
      "Już prawie gotowe...",
    ],
    [],
  );

  React.useEffect(() => {
    const interval = window.setInterval(() => {
      setPhraseIndex((previous) => (previous + 1) % phrases.length);
    }, 3000);

    return () => {
      window.clearInterval(interval);
    };
  }, [phrases.length]);

  // Wyślij początkową wiadomość jeśli istnieje
  React.useEffect(() => {
    if (hasSentInitial.current) {
      return;
    }

    try {
      const storageKey = `chat:init:${chatId}`;
      const stored = window.localStorage.getItem(storageKey);

      if (stored != null && messages.length === 0) {
        hasSentInitial.current = true;
        setIsAwaitingAssistant(true);
        void sendMessage({ text: stored });
        window.localStorage.removeItem(storageKey);
      }
    } catch (error) {
      console.error("Nie udało się pobrać wiadomości startowej", error);
    }
  }, [chatId, messages.length, sendMessage]);

  const latestAssistant = React.useMemo(() => {
    return [...messages].toReversed().find((m) => m.role === "assistant");
  }, [messages]);

  const hasAssistantContent = React.useMemo(() => {
    if (latestAssistant == null) {
      return false;
    }

    return latestAssistant.parts.some((part) => {
      if (part.type === "text") {
        return part.text.trim().length > 0;
      }
      if (part.type === "tool-call" || part.type === "tool-result") {
        return true;
      }
      if (part.type.startsWith("tool-")) {
        return true;
      }
      return false;
    });
  }, [latestAssistant]);

  React.useEffect(() => {
    if (hasAssistantContent) {
      setIsAwaitingAssistant(false);
    }
  }, [hasAssistantContent]);

  React.useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length]);

  const appendAssistantMessage = (text: string) => {
    setMessages((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        role: "assistant",
        parts: [
          {
            type: "text",
            text,
          },
        ],
      },
    ]);
  };

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("pdf", file);

      const response = await fetch("/api/chat/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorMessage = await response.text();
        throw new Error(errorMessage || "Upload failed");
      }

      const payload = (await response.json()) as {
        fileName: string;
        analysis: {
          summary: string;
          structured_accident?: Record<string, string | null | undefined>;
        };
      };

      const labels: Record<string, string> = {
        accident_date: "Data wypadku",
        accident_time: "Godzina",
        location: "Lokalizacja",
        injuries: "Obrażenia",
        medical_facility: "Placówka medyczna",
        reportee_name: "Poszkodowany",
        employer: "Pracodawca",
        reference_number: "Numer referencyjny",
      };

      const extractedLines = Object.entries(
        payload.analysis.structured_accident ?? {},
      ).flatMap(([key, value]) => {
        if (typeof value !== "string") {
          return [] as string[];
        }
        const trimmed = value.trim();
        if (trimmed.length === 0) {
          return [] as string[];
        }
        return [`${labels[key] ?? key}: ${trimmed}`];
      });

      const extractedBlock =
        extractedLines.length > 0
          ? `Wydobyte pola:\n${extractedLines.join("\n")}`
          : "Nie udało się pewnie wydobyć pól z pliku.";

      appendAssistantMessage(
        [
          `Użytkownik chciałby zgłosić wypadek: ${payload.fileName}.`,
          payload.analysis.summary,
          extractedBlock,
        ]
          .filter(Boolean)
          .join("\n\n"),
      );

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

      setIsAwaitingAssistant(true);
      void sendMessage({ text: autoPrompt });
    } catch (error) {
      const reason =
        error instanceof Error ? error.message : "Nieznany błąd przetwarzania";
      console.error("Upload PDF failed", error);
      toast.error(
        `Nie udało się przeanalizować PDF. Spróbuj ponownie. (${reason})`,
      );
    } finally {
      setIsUploading(false);
    }
  };

  const showThinking = isAwaitingAssistant && !hasAssistantContent;
  return (
    <ChatShell
      input={input}
      onInputChange={setInput}
      onSubmit={(event) => {
        event.preventDefault();
        setIsAwaitingAssistant(true);
        void sendMessage({ text: input });
        setInput("");
      }}
      submitDisabled={!input.trim()}
      onFileUpload={handleFileUpload}
      uploadDisabled={isUploading}
      helperText={
        isUploading
          ? "Przetwarzam załączony PDF i wyciągam kluczowe dane..."
          : undefined
      }
    >
      {messages.flatMap((message) => {
        const isHiddenAutoPrompt =
          message.role === "user" &&
          message.parts.every((part) => {
            return (
              part.type === "text" &&
              part.text.includes(
                "Automatyczny odczyt danych z załączonego PDF.",
              )
            );
          });

        if (isHiddenAutoPrompt) {
          return [
            <p
              key={`placeholder-${message.id}`}
              className="text-muted-foreground mb-2 ml-auto w-fit text-right text-xs"
            >
              Użytkownik przesłał PDF do automatycznego wypełnienia zgłoszenia.
            </p>,
          ];
        }

        return message.parts.map((part, index) => {
          const partKey =
            part.type === "tool-call"
              ? `tool-call-${part.toolCallId}`
              : part.type === "tool-result"
                ? `tool-result-${part.toolCallId}`
                : `text-${message.id}-${part.type}-${index.toString()}`;

          if (part.type === "text") {
            return (
              <Message
                key={partKey}
                from={message.role === "user" ? "user" : "assistant"}
              >
                <MessageContent className="rounded-3xl">
                  <ResponseMarkdown className="">{part.text}</ResponseMarkdown>
                </MessageContent>
                {message.role === "assistant" ? (
                  <MessageAvatar src="/zus.svg" name="Zusownik" />
                ) : null}
              </Message>
            );
          }

          if (part.type === "tool-call" || part.type.startsWith("tool-")) {
            const toolName =
              (part as { toolName?: string }).toolName ??
              (part as { name?: string }).name ??
              part.type;
            const friendlyName =
              toolName === "tool-submit_zus_accident_report"
                ? "Zapis zgłoszenia w ZUS"
                : toolName;

            return (
              <p key={partKey} className="text-muted-foreground mb-2 text-xs">
                Wywołano narzędzie: {friendlyName}
              </p>
            );
          }

          if (part.type === "tool-result") {
            return null;
          }

          return null;
        });
      })}

      <AnimatePresence mode="wait">
        {showThinking ? (
          <motion.div
            key={phraseIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25 }}
            className="py-3"
          >
            <ShimmeringText text={phrases[phraseIndex]} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div ref={bottomRef} />
    </ChatShell>
  );
}
