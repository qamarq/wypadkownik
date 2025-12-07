"use client";

import { useRouter } from "next/navigation";
import React from "react";

import { ChatShell } from "@/app/(loggedin)/zglos/chat-shell";

export default function ZglosPage() {
  const [input, setInput] = React.useState("");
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
      submitDisabled={!input.trim()}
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
