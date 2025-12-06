"use client";

import { useMutation } from "@tanstack/react-query";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

import { updateDecision } from "../actions";

export function StatusButtons({ reportId }: { reportId: string }) {
  const mutation = useMutation({
    mutationKey: ["update-decision", reportId],
    mutationFn: async (approved: boolean) => {
      await updateDecision({ reportId, approved });
    },
  });

  return (
    <ButtonGroup>
      <Button
        variant="default"
        className="bg-emerald-500 hover:bg-emerald-500/90"
        size="sm"
        onClick={() =>
          toast.promise(mutation.mutateAsync(true), {
            loading: "Zatwierdzanie zgłoszenia...",
            success: "Zgłoszenie zatwierdzone!",
            error: "Wystąpił błąd podczas zatwierdzania zgłoszenia.",
          })
        }
      >
        Zatwierdź <Check />
      </Button>
      <Button
        variant="destructive"
        size="sm"
        onClick={() =>
          toast.promise(mutation.mutateAsync(false), {
            loading: "Odrzucanie zgłoszenia...",
            success: "Zgłoszenie odrzucone!",
            error: "Wystąpił błąd podczas odrzucania zgłoszenia.",
          })
        }
      >
        Odrzuć <X />
      </Button>
    </ButtonGroup>
  );
}
