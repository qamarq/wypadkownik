"use client";

import { Download, Printer } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";
import { createReviewerOpinionPdf } from "@/lib/opinion-pdf";
import type { OpinionPdfData } from "@/lib/opinion-pdf";

interface OpinionActionsProps {
  report: OpinionPdfData;
}

const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
};

const openPrintDialog = (blob: Blob) => {
  const url = URL.createObjectURL(blob);
  const iframe = document.createElement("iframe");
  iframe.style.display = "none";
  iframe.src = url;
  document.body.append(iframe);

  const cleanup = () => {
    URL.revokeObjectURL(url);
    setTimeout(() => {
      iframe.remove();
    }, 1000);
  };

  iframe.addEventListener("load", () => {
    // Give the PDF plugin a moment to render before invoking print.
    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (error) {
        console.error("Print attempt failed", error);
      }
    }, 200);
  });

  // Cleanup after printing completes (best-effort; not all browsers fire this reliably)
  window.addEventListener("afterprint", cleanup, { once: true });
  // Fallback cleanup in case afterprint doesn't fire
  setTimeout(cleanup, 5000);
};

export function OpinionActions({ report }: OpinionActionsProps) {
  const [isBusy, setIsBusy] = useState(false);

  const filename = useMemo(
    () => `opinia-${report.referenceNumber ?? report.reportId}.pdf`,
    [report.referenceNumber, report.reportId],
  );

  const handleDownload = useCallback(async () => {
    setIsBusy(true);
    try {
      const blob = await createReviewerOpinionPdf(report);
      triggerDownload(blob, filename);
    } catch (error) {
      console.error("Nie udało się wygenerować PDF opinii:", error);
    } finally {
      setIsBusy(false);
    }
  }, [filename, report]);

  const handlePrint = useCallback(async () => {
    setIsBusy(true);
    try {
      const blob = await createReviewerOpinionPdf(report);
      openPrintDialog(blob);
    } catch (error) {
      console.error("Nie udało się otworzyć okna druku opinii:", error);
    } finally {
      setIsBusy(false);
    }
  }, [report]);

  return (
    <ButtonGroup>
      <Button
        variant="outline"
        size="sm"
        onClick={handlePrint}
        disabled={isBusy}
        aria-busy={isBusy}
      >
        <Printer className="size-4" />
        Drukuj opinię
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={handleDownload}
        disabled={isBusy}
        aria-busy={isBusy}
      >
        <Download className="size-4" />
        Pobierz opinię
      </Button>
    </ButtonGroup>
  );
}
