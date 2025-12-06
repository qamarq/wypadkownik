"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { ChatShell } from "@/app/(loggedin)/zglos/chat-shell";

export default function ZglosPage() {
  const [input, setInput] = React.useState("");
  const router = useRouter();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!input.trim()) {
      return;
    }

    // Generuj nowe ID dla chatu i przekieruj
    const newChatId = crypto.randomUUID();

    // Zachowaj pierwszą wiadomość w localStorage, aby odebrać ją na widoku czatu
    try {
      const storageKey = `chat:init:${newChatId}`;
      window.localStorage.setItem(storageKey, input);
    } catch (error) {
      console.error("Nie udało się zapisać wiadomości startowej", error);
    }

    router.push(`/zglos/${newChatId}`);
  };

  return (
    <ChatShell
      input={input}
      onInputChange={setInput}
      onSubmit={handleSubmit}
      submitDisabled={!input.trim()}
    >
      <div className="flex h-full items-center justify-center">
        <div className="text-center text-gray-500">
          <h2 className="mb-2 text-2xl font-semibold">Nowe zgłoszenie</h2>
          <p>Rozpocznij rozmowę, aby zgłosić wypadek przy pracy</p>
        </div>
      </div>
    </ChatShell>
  );
}
