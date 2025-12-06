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
      "Agent is thinking...",
      "Processing your request...",
      "Analyzing the data...",
      "Generating response...",
      "Almost there...",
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
    const text = latestAssistant.parts
      .map((part) => (part.type === "text" ? part.text : ""))
      .join("");
    return text.trim().length > 0;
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
      {messages.map((message) => (
        <Message
          key={message.id}
          from={message.role === "user" ? "user" : "assistant"}
        >
          <MessageContent>
            <ResponseMarkdown className="">
              {message.parts
                .map((part) => (part.type === "text" ? part.text : null))
                .join("")}
            </ResponseMarkdown>
          </MessageContent>
          {message.role === "assistant" ? (
            <MessageAvatar src="/user-avatar.jpg" name="John" />
          ) : null}
        </Message>
      ))}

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
