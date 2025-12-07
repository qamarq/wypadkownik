"use client";

import { Loader2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

export function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <Card className="w-full max-w-md rounded-2xl">
      <CardHeader>
        <CardTitle className="text-lg md:text-xl">Zaloguj się</CardTitle>
        <CardDescription className="text-xs md:text-sm">
          Wprowadź swoje dane logowania, aby uzyskać dostęp do swojego konta.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4">
          <div className="grid gap-2">
            <Label htmlFor="email">Adres email</Label>
            <Input
              className="h-auto rounded-2xl p-3"
              id="email"
              type="email"
              placeholder="jan.kowalski@example.com"
              required
              onChange={(event) => {
                setEmail(event.target.value);
              }}
              value={email}
            />
          </div>

          <div className="grid gap-2">
            <div className="flex items-center">
              <Label htmlFor="password">Hasło</Label>
            </div>

            <Input
              className="h-auto rounded-2xl p-3"
              id="password"
              type="password"
              placeholder="********"
              autoComplete="current-password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
              }}
            />
          </div>

          <Button
            type="submit"
            className="w-full rounded-2xl"
            size={"lg"}
            disabled={loading}
            onClick={async () => {
              await signIn.email(
                {
                  email,
                  password,
                  callbackURL: "/zgloszenia",
                },
                {
                  onRequest: () => {
                    setLoading(true);
                  },
                  onResponse: () => {
                    setLoading(false);
                  },
                },
              );
            }}
          >
            {loading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <p> Zaloguj się </p>
            )}
          </Button>

          <div className="relative flex items-center justify-center gap-2">
            <div className="bg-muted-foreground absolute top-3 h-px w-full"></div>
            <p className="z-10 bg-white px-2">albo</p>
          </div>

          <div
            className={cn(
              "flex w-full items-center gap-2",
              "flex-col justify-between",
            )}
          >
            <Button
              size={"lg"}
              variant="outline"
              className={cn("w-full gap-2 rounded-2xl")}
              disabled={loading}
              onClick={async () => {
                await signIn.social(
                  {
                    provider: "google",
                    callbackURL: "/dashboard",
                  },
                  {
                    onRequest: () => {
                      setLoading(true);
                    },
                    onResponse: () => {
                      setLoading(false);
                    },
                  },
                );
              }}
            >
              <div className="h-7 w-7 overflow-hidden rounded-xs">
                <Image
                  src="/mobywatel.png"
                  alt="Mobywatel logo"
                  className="scale-125"
                  width={40}
                  height={40}
                  unoptimized
                />
              </div>
              Zaloguj się z mObywatelem
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
