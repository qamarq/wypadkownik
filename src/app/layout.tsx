import { SlashIcon } from "lucide-react";
import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { Toaster } from "sonner";

import { LogoutButton } from "@/components/logout-button";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { QueryProvider } from "@/lib/query-client";

import "./globals.css";

const space_grotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Wypadkownik",
  description: "Aplikacja do zarządzania zgłoszeniami wypadków",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return (
    <html lang="pl">
      <QueryProvider>
        <body
          className={`${space_grotesk.variable} flex min-h-screen flex-col items-center bg-slate-100 font-sans antialiased`}
        >
          <header className="flex w-full items-center justify-between p-4">
            <Link href="/" className="flex items-center">
              <Image
                src="/zus.svg"
                alt="ZUS logo"
                width={40}
                height={40}
                unoptimized
              />
              <SlashIcon className="text-primary mx-2 h-6 w-6 -rotate-6" />
              <h1 className="text-primary text-2xl font-semibold">
                Wypadkownik
              </h1>
            </Link>
            {session == null ? (
              <Button asChild>
                <Link href="/auth/login">Panel logowania</Link>
              </Button>
            ) : (
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-muted-foreground">Cześć, </span>{" "}
                  <span className="font-semibold">{session.user.name}</span>
                </div>
                {session.user.role === "admin" ? (
                  <Button variant="outline" asChild>
                    <Link href="/zgloszenia">Panel zgłoszeń</Link>
                  </Button>
                ) : null}
                <LogoutButton />
              </div>
            )}
          </header>
          {children}
          <Toaster />
        </body>
      </QueryProvider>
    </html>
  );
}
