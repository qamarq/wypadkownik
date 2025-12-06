"use client";

import { ArrowUpIcon, PlusIcon } from "lucide-react";
import React from "react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/components/ui/input-group";
import { Separator } from "@/components/ui/separator";

interface ChatShellProps {
  children: React.ReactNode;
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  submitDisabled?: boolean;
  sidebar?: React.ReactNode;
}

export function ChatShell({
  children,
  input,
  onInputChange,
  onSubmit,
  submitDisabled,
  sidebar,
}: ChatShellProps) {
  return (
    <div className="mx-auto flex h-full w-full flex-1">
      <div className="min-w-[300px]">{sidebar ?? "siemano"}</div>
      <div className="flex flex-1 flex-col">
        <div className="flex w-full flex-1 flex-col rounded-tl-xl bg-white p-5">
          <div className="h-[calc(100dvh-185px)] overflow-y-scroll">
            {children}
          </div>

          <form onSubmit={onSubmit}>
            <InputGroup>
              <InputGroupInput
                value={input}
                onChange={(event) => {
                  onInputChange(event.currentTarget.value);
                }}
                placeholder="Ask, Search or Chat..."
              />
              <InputGroupAddon align="block-end">
                <InputGroupButton
                  variant="outline"
                  className="rounded-full"
                  size="icon-xs"
                >
                  <PlusIcon />
                </InputGroupButton>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <InputGroupButton variant="ghost">Auto</InputGroupButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    side="top"
                    align="start"
                    className="[--radius:0.95rem]"
                  >
                    <DropdownMenuItem>Auto</DropdownMenuItem>
                    <DropdownMenuItem>Agent</DropdownMenuItem>
                    <DropdownMenuItem>Manual</DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
                <InputGroupText className="ml-auto">52% used</InputGroupText>
                <Separator orientation="vertical" className="h-4!" />
                <InputGroupButton
                  variant="default"
                  className="rounded-full"
                  size="icon-xs"
                  disabled={submitDisabled}
                  type="submit"
                >
                  <ArrowUpIcon />
                  <span className="sr-only">Send</span>
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
        </div>
      </div>
    </div>
  );
}
