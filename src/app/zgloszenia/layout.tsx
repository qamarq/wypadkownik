import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { auth } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
  if (session?.user?.role == null || session.user?.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="bg-background flex min-h-full w-2/3">
      {/* Sidebar */}
      <aside className="bg-card sticky top-0 h-fit shrink-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold">Panel zarządzania</h1>
          <p className="text-muted-foreground text-md mt-1">Zgłoszenia ZUS</p>
        </div>
        <nav className="space-y-2 px-4">
          <Link
            href="/zgloszenia"
            className="hover:bg-muted block rounded-lg px-4 py-2 transition-colors"
          >
            Lista zgłoszeń
          </Link>
          {/* <Link
            href="/zgloszenia/settings"
            className="hover:bg-muted block rounded-lg px-4 py-2 transition-colors"
          >
            Settings
          </Link> */}
        </nav>
      </aside>
      {/* Main Content */}
      <main className="flex-1 border-l">
        <div className="bg-card sticky top-0 z-10 border-b">
          <div className="flex items-center justify-between p-6">
            <h2 className="text-xl font-semibold">Reports Dashboard</h2>
            <div className="text-muted-foreground text-sm">
              Zalogowano jako: {session.user.name}
            </div>
          </div>
        </div>
        <div className="p-6">{children}</div>
      </main>
    </div>
  );
}
