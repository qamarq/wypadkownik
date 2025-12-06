import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { headers } from "next/headers";
import Link from "next/link";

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
          className={`${space_grotesk.variable} flex min-h-screen flex-col items-center font-sans antialiased`}
        >
          <header className="flex w-full items-center justify-between p-4">
            <Link href="/">
              <h1 className="text-2xl font-semibold text-blue-500">
                Wypadkownik
              </h1>
            </Link>
            {session == null ? (
              <Button asChild>
                <Link href="/auth/login">Zaloguj się</Link>
              </Button>
            ) : (
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-muted-foreground">Cześć, </span>{" "}
                  <span className="uppercase">{session.user.name}</span>
                </div>
                <LogoutButton />
              </div>
            )}
          </header>
          {children}
          <footer className="mb-4">
            <p>© 2025 Wypadkownik. Wszelkie prawa zastrzeżone.</p>
          </footer>
        </body>
      </QueryProvider>
    </html>
  );
}
