"use client";

import { ArrowUpIcon, Loader2Icon, PlusIcon } from "lucide-react";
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

interface ChatInputFormProps {
  input: string;
  onInputChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
  submitDisabled?: boolean;
  helperText?: React.ReactNode;
  onFileUpload?: (file: File) => void;
  uploadDisabled?: boolean;
}

function ChatInputForm({
  input,
  onInputChange,
  onSubmit,
  submitDisabled,
  helperText,
  onFileUpload,
  uploadDisabled,
}: ChatInputFormProps) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const isUploadDisabled = uploadDisabled === true;

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (file == null) {
      return;
    }
    if (typeof onFileUpload === "function") {
      onFileUpload(file);
    }
    event.target.value = "";
  };

  return (
    <form onSubmit={onSubmit}>
      <InputGroup className="rounded-2xl! bg-white">
        <InputGroupInput
          value={input}
          onChange={(event) => {
            onInputChange(event.currentTarget.value);
          }}
          placeholder="Opisz swój wypadek lub zapytaj..."
          className="mb-3"
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton
            variant="outline"
            className="rounded-full"
            size="icon-xs"
            type="button"
            onClick={handleFileButtonClick}
            disabled={isUploadDisabled}
          >
            {isUploadDisabled ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <PlusIcon />
            )}
          </InputGroupButton>
          <input
            ref={fileInputRef}
            className="hidden"
            type="file"
            accept="application/pdf"
            onChange={handleFileChange}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <InputGroupButton variant="ghost" type="button">
                Auto
              </InputGroupButton>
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
          <InputGroupText className="ml-auto">Start</InputGroupText>
          <Separator orientation="vertical" className="h-4!" />
          <InputGroupButton
            variant="default"
            className="rounded-full"
            size="icon-xs"
            disabled={submitDisabled}
            type="submit"
          >
            {(submitDisabled ?? false) && input ? (
              <Loader2Icon className="animate-spin" />
            ) : (
              <ArrowUpIcon />
            )}
            <span className="sr-only">Wyślij</span>
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {helperText === null ? null : (
        <p className="text-muted-foreground mt-3 text-sm">{helperText}</p>
      )}
    </form>
  );
}

export { ChatInputForm };
