"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { ChatInputForm } from "@/app/(loggedin)/zglos/chat-input-form";

function HomeChatStarter() {
  const router = useRouter();
  const [input, setInput] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);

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
      submitDisabled={!input.trim() || isSubmitting}
      helperText="Zacznij rozmowę tutaj – przeniesiemy Cię do czatu zgłoszenia."
    />
  );
}

export { HomeChatStarter };
