import html2canvas from "html2canvas";
import { jsPDF as JsPDF } from "jspdf";
import type { jsPDFOptions } from "jspdf";

export interface PdfRenderOptions {
  /** Page format for jsPDF (e.g., "a4", "letter"). Defaults to A4. */
  format?: jsPDFOptions["format"];
  /** Page orientation. Defaults to portrait. */
  orientation?: jsPDFOptions["orientation"];
  /** Padding (px) around the element before rendering. Defaults to 0. */
  padding?: number;
  /** Canvas scale to improve sharpness. Defaults to devicePixelRatio. */
  scale?: number;
}

type JsPdfInstance = InstanceType<typeof JsPDF>;

interface RenderResult {
  pdf: JsPdfInstance;
  blob: Blob;
  blobUrl: string;
}

export async function renderElementToPdf(
  element: HTMLElement,
  options: PdfRenderOptions = {},
): Promise<RenderResult> {
  const format = options.format ?? "a4";
  const orientation = options.orientation ?? "p";
  const padding = options.padding ?? 0;
  const scale =
    options.scale ??
    (typeof window !== "undefined" && window.devicePixelRatio
      ? window.devicePixelRatio
      : 2);

  const rect = element.getBoundingClientRect();

  const canvas = await html2canvas(element, {
    scale,
    backgroundColor: "#ffffff",
    useCORS: true,
    logging: false,
    scrollX: 0,
    scrollY: 0,
    x: rect.left - padding,
    y: rect.top - padding,
    width: rect.width + padding * 2,
    height: rect.height + padding * 2,
    onclone: (clonedDocument) => {
      // Strip external styles to avoid unsupported color functions (e.g., lab/oklch) during parsing.
      const styleNodes = clonedDocument.querySelectorAll(
        "link[rel=stylesheet], style",
      );
      for (const node of styleNodes) {
        if (!element.contains(node as HTMLElement)) {
          node.remove();
        }
      }
    },
  });

  const imgData = canvas.toDataURL("image/png");
  const pdf = new JsPDF({ orientation, unit: "pt", format });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;

  const ratio = Math.min(pageWidth / imgWidth, pageHeight / imgHeight);
  const renderWidth = imgWidth * ratio;
  const renderHeight = imgHeight * ratio;
  const offsetX = (pageWidth - renderWidth) / 2;
  const offsetY = (pageHeight - renderHeight) / 2;

  pdf.addImage(imgData, "PNG", offsetX, offsetY, renderWidth, renderHeight);

  const blob = pdf.output("blob");
  const blobUrl = URL.createObjectURL(blob);

  return { pdf, blob, blobUrl };
}
