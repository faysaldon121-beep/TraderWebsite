"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import jsQR from "jsqr";
import { Camera, CameraOff, Upload, ShieldAlert, ShieldCheck, Copy, ExternalLink, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/toast";

const SHORTENERS = ["bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "cutt.ly", "rebrand.ly", "shorturl.at"];

function analyse(text: string): { level: "safe" | "warn" | "danger"; warnings: string[]; link?: string } {
  const warnings: string[] = [];
  let link: string | undefined;
  try {
    const url = new URL(text);
    if (url.protocol === "http:" || url.protocol === "https:") link = text;
  } catch { /* not a URL */ }

  if (link) {
    const u = new URL(link);
    if (u.protocol === "http:") warnings.push("Uses plain HTTP — your traffic is not encrypted.");
    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname)) warnings.push("Links to a raw IP address instead of a domain name.");
    if (u.hostname.startsWith("xn--") || u.hostname.includes(".xn--")) warnings.push("Internationalized (punycode) domain — could imitate a brand.");
    if (SHORTENERS.some((s) => u.hostname === s || u.hostname.endsWith("." + s))) warnings.push("Shortened link — the real destination is hidden until you open it.");
    if (u.username || u.password) warnings.push("Contains credentials before the hostname (a classic spoofing trick).");
    if (u.hostname.split(".").length > 4) warnings.push("Unusually deep subdomain — brands are often faked this way.");
  }
  if (/^(javascript|data|vbscript|file):/i.test(text.trim())) warnings.push("Executable or local-file scheme — do not open this.");
  const level = warnings.length >= 2 ? "danger" : warnings.length === 1 ? "warn" : "safe";
  return { level, warnings, link };
}

export default function Scanner() {
  const { toast } = useToast();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setScanning(false);
  }, []);

  useEffect(() => () => stop(), [stop]);

  const tick = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState !== video.HAVE_ENOUGH_DATA) {
      rafRef.current = requestAnimationFrame(tick);
      return;
    }
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
    if (code?.data) {
      setResult(code.data);
      stop();
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  }, [stop]);

  const start = async () => {
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setScanning(true);
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setError("Couldn’t access the camera. Check permissions, or upload an image instead.");
    } finally {
      setBusy(false);
    }
  };

  const onFile = async (file?: File) => {
    if (!file) return;
    setError("");
    setResult(null);
    setBusy(true);
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bitmap.width * scale);
      canvas.height = Math.round(bitmap.height * scale);
      const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(img.data, img.width, img.height, { inversionAttempts: "attemptBoth" });
      if (code?.data) setResult(code.data);
      else setError("No QR code found in that image. Try a sharper crop with more contrast.");
    } catch {
      setError("That file couldn’t be read as an image.");
    } finally {
      setBusy(false);
    }
  };

  const analysis = result ? analyse(result) : null;

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden">
        <div className="relative aspect-video bg-zinc-950">
          <video ref={videoRef} className="h-full w-full object-cover" playsInline muted aria-label="Camera preview" />
          <canvas ref={canvasRef} className="hidden" />
          {!scanning && (
            <div className="absolute inset-0 grid place-items-center p-6 text-center">
              <div>
                <Camera className="mx-auto h-8 w-8 text-zinc-500" />
                <p className="mt-2 text-sm font-medium text-zinc-300">Camera is off</p>
                <button onClick={start} disabled={busy} className="btn-primary mt-3">
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />} Start camera
                </button>
              </div>
            </div>
          )}
          {scanning && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="h-48 w-48 rounded-lg border-2 border-white/70 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]" />
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800">
          {scanning ? (
            <button onClick={stop} className="btn-secondary"><CameraOff className="h-4 w-4" /> Stop</button>
          ) : (
            <button onClick={start} className="btn-primary"><Camera className="h-4 w-4" /> Scan with camera</button>
          )}
          <label className="btn-secondary cursor-pointer">
            <Upload className="h-4 w-4" /> Upload image
            <input type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
          <span className="ml-auto text-[11px] text-zinc-500">Runs locally with jsQR</span>
        </div>
      </div>

      {error && <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200" role="alert">{error}</p>}

      {result && analysis && (
        <div className="card p-5">
          <div className="flex items-center gap-2">
            {analysis.level === "safe" ? <ShieldCheck className="h-4 w-4 text-emerald-600" /> : <ShieldAlert className="h-4 w-4 text-amber-600" />}
            <h2 className="text-sm font-bold">
              {analysis.level === "safe" ? "Looks safe" : analysis.level === "warn" ? "Check before opening" : "High risk — be careful"}
            </h2>
          </div>

          {analysis.warnings.length > 0 && (
            <ul className="mt-2 space-y-1 rounded-lg bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              {analysis.warnings.map((w) => <li key={w}>• {w}</li>)}
            </ul>
          )}

          <pre className="mt-3 max-h-56 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-zinc-50 p-3 font-mono text-xs text-zinc-800 dark:bg-zinc-950 dark:text-zinc-200">{result}</pre>

          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn-secondary" onClick={() => navigator.clipboard.writeText(result).then(() => toast("Copied"))}><Copy className="h-4 w-4" /> Copy</button>
            {analysis.link && (
              <a href={analysis.link} target="_blank" rel="noopener noreferrer nofollow" className="btn-primary"><ExternalLink className="h-4 w-4" /> Open link</a>
            )}
            {analysis.warnings.length > 0 && (
              <a href="/contact" className="btn-ghost text-xs">Report this code</a>
            )}
            <button className="btn-ghost text-xs" onClick={() => setResult(null)}>Scan another</button>
          </div>
        </div>
      )}
    </div>
  );
}
