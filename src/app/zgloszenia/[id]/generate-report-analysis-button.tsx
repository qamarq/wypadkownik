"use client";

import { useMutation } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { RainbowButton } from "@/components/ui/rainbow-button";
import type { ZusAccidentReport } from "@/db/schema";

import { generateReportAnalysis } from "../actions";

export function GenerateReportAnalysisButton({
  report,
}: {
  report: ZusAccidentReport;
}) {
  const router = useRouter();

  const mutation = useMutation({
    mutationKey: ["generate-ai-analysis", report.id],
    mutationFn: async () => generateReportAnalysis(report),
    onSuccess: () => {
      router.refresh();
    },
    onError: () => {
      toast.error(
        "Wystąpił błąd podczas generowania analizy AI dla tego zgłoszenia",
      );
    },
  });

  return (
    <RainbowButton
      variant="outline"
      className="rounded-md text-sm"
      size="sm"
      disabled={mutation.isPending}
      onClick={() => {
        mutation.mutate();
      }}
    >
      <Sparkles className="text-yellow-300" />
      {mutation.isPending
        ? "Trwa generowanie"
        : report.chatbotAnalysis == null
          ? "Analizuj z AI"
          : "Wygeneruj ponownie"}
    </RainbowButton>
  );
}
