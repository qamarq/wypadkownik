"use client";

import { Clock, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import React from "react";

import { ChatInputForm } from "./chat-input-form";

interface ChatShellProps {
  children: React.ReactNode;
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  submitDisabled?: boolean;
  sidebar?: React.ReactNode;
  onFileUpload?: (file: File) => void;
  uploadDisabled?: boolean;
  helperText?: React.ReactNode;
}

export function ChatShell({
  children,
  input,
  onInputChange,
  onSubmit,
  submitDisabled,
  onFileUpload,
  uploadDisabled,
  helperText,
}: ChatShellProps) {
  return (
    <div className="mx-auto flex h-full w-full flex-1 gap-2">
      <aside className="flex max-h-[calc(100dvh-70px)] max-w-[400px] flex-col gap-4 rounded-r-4xl bg-green-800 p-4 text-white shadow-xl ring-1 shadow-slate-900/30 ring-white/10">
        <header className="flex items-center justify-between gap-3 rounded-2xl bg-white/5 px-4 py-3 ring-1 ring-white/10 backdrop-blur-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-emerald-400 to-teal-500 text-slate-950 shadow-lg shadow-emerald-500/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs tracking-[0.15em] text-emerald-100/80 uppercase">
                Bezpieczeństwo
              </p>
              <p className="text-lg font-semibold text-balance">
                Centrum Kontaktu Klientów
              </p>
            </div>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-emerald-400/15 px-3 py-1 text-xs font-semibold tracking-wide text-nowrap text-emerald-100 uppercase ring-1 ring-emerald-400/40">
            • Online
          </span>
        </header>

        <div className="flex flex-col gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-2xl">
          <p className="text-sm text-slate-200/90">
            Skontaktuj się z nami, jeśli potrzebujesz natychmiastowego wsparcia
            albo chcesz zgłosić poważny incydent.
          </p>
          <div className="grid grid-cols-1 gap-3">
            <a
              href="tel:+48123456789"
              className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-3 transition hover:bg-white/15"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-100 ring-1 ring-emerald-400/40">
                <Phone className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="text-xs tracking-[0.08em] text-emerald-100/90 uppercase">
                  Telefon alarmowy
                </p>
                <p className="text-base font-semibold">+48 22 560 16 00</p>
              </div>
            </a>
            <a
              href="mailto:cot@zus.pl"
              className="flex items-center gap-3 rounded-xl bg-white/10 px-3 py-3 transition hover:bg-white/15"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-400/20 text-sky-100 ring-1 ring-sky-400/40">
                <Mail className="h-5 w-5" />
              </span>
              <div className="leading-tight">
                <p className="text-xs tracking-[0.08em] text-sky-100/90 uppercase">
                  E-mail
                </p>
                <p className="text-base font-semibold">cot@zus.pl</p>
              </div>
            </a>
          </div>
        </div>

        <div className="grid gap-3 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <MapPin className="h-5 w-5 text-emerald-100" />
            </div>
            <div className="leading-tight">
              <p className="text-xs tracking-[0.08em] text-slate-200/80 uppercase">
                Biuro BHP
              </p>
              <p className="font-semibold">ul. Świętej Trójcy 33,</p>
              <p className="text-sm text-slate-200/90">85-224 Bydgoszcz</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <Clock className="h-5 w-5 text-emerald-100" />
            </div>
            <div className="leading-tight">
              <p className="text-xs tracking-[0.08em] text-slate-200/80 uppercase">
                Godziny
              </p>
              <p className="font-semibold">Pn–Pt 8:00–15:00</p>
              <p className="text-sm text-slate-200/90">
                Dyżur 24/7 dla nagłych zdarzeń
              </p>
            </div>
          </div>
        </div>
      </aside>
      <div className="flex flex-1 flex-col">
        <div className="flex w-full flex-1 flex-col rounded-tl-4xl bg-white p-5 shadow-lg">
          <div className="h-[calc(100dvh-210px)] overflow-y-scroll">
            {children}
          </div>

          <ChatInputForm
            input={input}
            onInputChange={onInputChange}
            onSubmit={onSubmit}
            submitDisabled={submitDisabled}
            onFileUpload={onFileUpload}
            uploadDisabled={uploadDisabled}
            helperText={helperText}
          />
        </div>
      </div>
    </div>
  );
}
