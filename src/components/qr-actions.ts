"use client";
import type { QrStyle } from "@/lib/qr-style";

/** Loads the renderer on demand — it needs a DOM and must never run during SSR. */
async function renderer(data: string, style: QrStyle, size: number) {
  const [{ default: QRCodeStyling }, { buildOptions }] = await Promise.all([
    import("qr-code-styling"),
    import("@/lib/qr-options"),
  ]);
  return new QRCodeStyling(buildOptions(data, style, size));
}

export async function downloadQr(data: string, style: QrStyle, format: "png" | "jpg" | "svg" | "pdf", size: number, name = "easyqr-qr") {
  const qr = await renderer(data, style, size);
  if (format === "svg") {
    await qr.download({ extension: "svg", name });
    return;
  }
  const blob = await qr.getRawData(format === "jpg" ? "jpeg" : "png") as Blob;
  if (format === "pdf") {
    const { jsPDF } = await import("jspdf");
    const url = URL.createObjectURL(blob);
    const img = new Image();
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error("img")); img.src = url; });
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const w = 80, h = 80;
    doc.addImage(img, "PNG", 15, 15, w, h);
    doc.save(`${name}.pdf`);
    URL.revokeObjectURL(url);
    return;
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${name}.${format}`;
  a.click();
  URL.revokeObjectURL(url);
}

export async function copyQrImage(data: string, style: QrStyle, size = 800) {
  const qr = await renderer(data, style, size);
  const blob = await qr.getRawData("png") as Blob;
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
}
