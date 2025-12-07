"use client";

import { useChat } from "@ai-sdk/react";
import { AnimatePresence, motion } from "framer-motion";
import { useParams } from "next/navigation";
import React from "react";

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
  const bottomRef = React.useRef<HTMLDivElement | null>(null);

  const [input, setInput] = React.useState("");
  const { messages, sendMessage } = useChat({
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
    >
      {messages.flatMap((message) => {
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
