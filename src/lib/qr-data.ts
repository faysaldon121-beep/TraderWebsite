// QR payload formatters + validators for every supported type.
// Pure functions — safe to run client-side and in tests.
export type QrType =
  | "url" | "text" | "email" | "phone" | "sms" | "whatsapp" | "wifi"
  | "vcard" | "location" | "social" | "event" | "payment";

export interface QrPayload {
  type: QrType;
  fields: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[0-9\s\-().]{7,20}$/;

export function isValidUrl(v: string): boolean {
  try {
    const u = new URL(v.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch { return false; }
}
export function isValidEmail(v: string) { return EMAIL_RE.test(v.trim()); }
export function isValidPhone(v: string) { return PHONE_RE.test(v.trim()); }
export function isSafeHttpUrl(v: string): boolean {
  try {
    const u = new URL(v.trim());
    return u.protocol === "http:" || u.protocol === "https:";
  } catch { return false; }
}

/** Validate payload fields; returns map of field -> error message (empty = valid). */
export function validatePayload(p: QrPayload): Record<string, string> {
  const f = p.fields; const e: Record<string, string> = {};
  const req = (k: string, msg = "This field is required") => { if (!f[k]?.trim()) e[k] = msg; };
  switch (p.type) {
    case "url":
      req("url");
      if (f.url && !isValidUrl(f.url)) e.url = "Enter a valid URL starting with http:// or https://";
      break;
    case "text": req("text"); break;
    case "email":
      req("to");
      if (f.to && !isValidEmail(f.to)) e.to = "Enter a valid email address";
      break;
    case "phone":
      req("phone");
      if (f.phone && !isValidPhone(f.phone)) e.phone = "Enter a valid phone number (e.g. +1 555 123 4567)";
      break;
    case "sms":
      req("phone");
      if (f.phone && !isValidPhone(f.phone)) e.phone = "Enter a valid phone number";
      break;
    case "whatsapp":
      req("phone");
      if (f.phone && !isValidPhone(f.phone)) e.phone = "Enter a valid phone number";
      break;
    case "wifi":
      req("ssid");
      if (f.encryption && !["WPA", "WEP", "nopass"].includes(f.encryption)) e.encryption = "Invalid encryption";
      break;
    case "vcard": req("name"); break;
    case "location":
      req("query");
      break;
    case "social": {
      req("platform"); req("handle");
      if (f.handle && /\s/.test(f.handle)) e.handle = "Handle should not contain spaces";
      break;
    }
    case "event":
      req("title"); req("start");
      break;
    case "payment":
      req("address");
      // Accepts scheme URIs and https links outright (checked below in
      // formatQrData), plus raw addresses: legacy BTC (1…/3…), SegWit/Taproot
      // (bc1q…/bc1p…), legacy + SegWit Litecoin (L…/M…/ltc1…), Ethereum (0x…)
      // and Solana base58 (32–44 chars). bc1… was missing, so the placeholder's
      // own "bc1q…" example failed validation.
      if (f.address && !/^(bitcoin:|ethereum:|solana:|litecoin:|https?:\/\/|bc1[qp][ac-hj-np-z02-9]{11,59}|ltc1[ac-hj-np-z02-9]{11,59}|[13][a-km-zA-HJ-NP-Z1-9]{25,34}|[LM][a-km-zA-HJ-NP-Z1-9]{26,33}|0x[0-9a-fA-F]{40}|[1-9A-HJ-NP-Za-km-z]{32,44})/.test(f.address.trim()))
        e.address = "Enter a valid Bitcoin / crypto address or payment link";
      break;
  }
  return e;
}

function escWifi(s: string) { return s.replace(/([\\;:,"'])/g, "\\$1"); }
function escVcard(s: string) { return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n"); }

/** Build the exact string encoded in the QR code. */
export function formatQrData(p: QrPayload): string {
  const f = p.fields;
  switch (p.type) {
    case "url": return f.url.trim();
    case "text": return f.text;
    case "email": {
      const q = new URLSearchParams();
      if (f.subject) q.set("subject", f.subject);
      if (f.body) q.set("body", f.body);
      const s = q.toString();
      return `mailto:${f.to.trim()}${s ? "?" + s : ""}`;
    }
    case "phone": return `tel:${f.phone.trim()}`;
    case "sms": return `sms:${f.phone.trim()}${f.message ? `?&body=${encodeURIComponent(f.message)}` : ""}`;
    case "whatsapp": {
      const digits = f.phone.replace(/\D/g, "");
      return `https://wa.me/${digits}${f.message ? `?text=${encodeURIComponent(f.message)}` : ""}`;
    }
    case "wifi": {
      const enc = f.encryption || "WPA";
      const hidden = f.hidden === "true" ? ";H:true" : "";
      const pass = enc === "nopass" ? "" : `;P:${escWifi(f.password || "")}`;
      return `WIFI:T:${escWifi(f.ssid)};S:${enc}${pass}${hidden};;`;
    }
    case "vcard": {
      const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escVcard(f.name)}`];
      if (f.phone) lines.push(`TEL;TYPE=CELL:${f.phone}`);
      if (f.email) lines.push(`EMAIL:${f.email}`);
      if (f.company) lines.push(`ORG:${escVcard(f.company)}`);
      if (f.address) lines.push(`ADR:;;${escVcard(f.address)};;;;`);
      if (f.website) lines.push(`URL:${f.website}`);
      lines.push("END:VCARD");
      return lines.join("\n");
    }
    case "location": {
      const q = f.query.trim();
      if (/^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(q)) return `geo:${q}`;
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
    }
    case "social": {
      const h = f.handle.replace(/^@/, "").trim();
      const p = SOCIAL_PLATFORMS.find((x) => x.id === f.platform) || SOCIAL_PLATFORMS[0];
      return p.url(h);
    }
    case "event": {
      const dt = (s: string) => s.replace(/[-:]/g, "").replace(/\.\d+/, "");
      const lines = ["BEGIN:VEVENT", `SUMMARY:${f.title}`, `DTSTART:${dt(f.start)}`];
      if (f.end) lines.push(`DTEND:${dt(f.end)}`);
      if (f.location) lines.push(`LOCATION:${f.location}`);
      if (f.description) lines.push(`DESCRIPTION:${f.description}`);
      lines.push("END:VEVENT");
      return lines.join("\n");
    }
    case "payment": {
      const a = f.address.trim();
      if (/^(bitcoin:|ethereum:|solana:)/.test(a)) return a;
      if (/^https?:\/\//.test(a)) return a;
      const coin = (f.coin || "bitcoin").toLowerCase();
      return `${coin}:${a}`;
    }
  }
}

export const SOCIAL_PLATFORMS: { id: string; label: string; url: (h: string) => string }[] = [
  { id: "instagram", label: "Instagram", url: (h) => `https://instagram.com/${h}` },
  { id: "facebook", label: "Facebook", url: (h) => `https://facebook.com/${h}` },
  { id: "x", label: "X (Twitter)", url: (h) => `https://x.com/${h}` },
  { id: "linkedin", label: "LinkedIn", url: (h) => `https://linkedin.com/in/${h}` },
  { id: "youtube", label: "YouTube", url: (h) => `https://youtube.com/@${h}` },
  { id: "tiktok", label: "TikTok", url: (h) => `https://tiktok.com/@${h}` },
];

export const QR_TYPES: { id: QrType; label: string }[] = [
  { id: "url", label: "URL / Website" },
  { id: "text", label: "Plain Text" },
  { id: "email", label: "Email" },
  { id: "phone", label: "Phone" },
  { id: "sms", label: "SMS" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "wifi", label: "Wi-Fi" },
  { id: "vcard", label: "vCard" },
  { id: "location", label: "Location" },
  { id: "social", label: "Social" },
  { id: "event", label: "Event" },
  { id: "payment", label: "Payment" },
];
