"use client";

import { useRouter } from "next/navigation";

import { signOut } from "@/lib/auth-client";

import { Button } from "./ui/button";

export function LogoutButton() {
  const router = useRouter();

  return (
    <Button
      onClick={() => {
        void signOut();
        router.push("/");
        router.refresh();
      }}
    >
      Wyloguj się
    </Button>
  );
}
