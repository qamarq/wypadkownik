"use client";

import { useMutation } from "@tanstack/react-query";
import { Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { RainbowButton } from "@/components/ui/rainbow-button";
import { ShimmeringText } from "@/components/ui/shimmering-text";
import type { ZusAccidentReport } from "@/db/schema";
import { chatbotAnalysisSchema } from "@/lib/schemas";
import { cn } from "@/lib/utils";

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

  const chatbotAnalysis =
    mutation.data ??
    (report.chatbotAnalysis == null
      ? null
      : chatbotAnalysisSchema.parse(JSON.parse(report.chatbotAnalysis)));

  return (
    <>
      <div className="flex w-full flex-1 justify-center">
        {mutation.isPending ? (
          <ShimmeringText text="Trwa generowanie" />
        ) : chatbotAnalysis == null ? (
          <span className="text-muted-foreground">Brak analizy AI</span>
        ) : (
          <div className="mt-2 flex flex-col gap-1">
            <p
              className={cn(
                "max-w-2xl rounded-xl p-2 px-4 text-justify text-sm",
                chatbotAnalysis.shouldAccept
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-rose-50 text-rose-600",
              )}
            >
              {chatbotAnalysis.analysis}
            </p>
            <p className="text-muted-foreground mx-auto text-xs">
              Dane wygenerowane przez narzędzia sztucznej inteligencji są
              jedynie sugestią dla rozpatrującego wniosek
            </p>
          </div>
        )}
      </div>
      <RainbowButton
        variant="outline"
        className="rounded-md text-sm"
        size="sm"
        disabled={mutation.isPending}
        onClick={async () => mutation.mutateAsync()}
      >
        <Sparkles className="text-yellow-300" />{" "}
        {chatbotAnalysis == null ? "Analizuj z AI" : "Wygeneruj ponownie"}
      </RainbowButton>
    </>
  );
}
