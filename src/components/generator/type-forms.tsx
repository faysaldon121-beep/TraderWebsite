"use client";
import type { QrType } from "@/lib/qr-data";
import { SOCIAL_PLATFORMS } from "@/lib/qr-data";

interface Props {
  type: QrType;
  fields: Record<string, string>;
  errors: Record<string, string>;
  set: (patch: Record<string, string>) => void;
}

export function Field({ label, htmlFor, error, hint, children }: { label: string; htmlFor: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {hint && !error && <p className="hint">{hint}</p>}
      {error && <p className="error-text" role="alert">{error}</p>}
    </div>
  );
}

const Text = (p: React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) => {
  const { invalid, className, ...rest } = p;
  return <input {...rest} aria-invalid={invalid || undefined} className={`input ${invalid ? "border-red-400 focus:border-red-500 focus:ring-red-500/20" : ""} ${className || ""}`} />;
};

// No autoFocus on these fields, deliberately: focusing on mount scrolls the
// field into view (hiding the page H1 on mobile), animates the focus ring
// during load, and in a PageSpeed run it prevented any Largest Contentful
// Paint from being recorded (hero scrolled away before observation).
export default function TypeForm({ type, fields, errors, set }: Props) {
  const f = (k: string) => fields[k] || "";
  const change = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set({ [k]: e.target.value });

  switch (type) {
    case "url":
      return (
        <Field label="Website URL" htmlFor="url" error={errors.url} hint="Include https:// — we'll validate it for you.">
          <Text id="url" type="url" inputMode="url" placeholder="https://example.com" value={f("url")} onChange={change("url")} invalid={!!errors.url} />
        </Field>
      );
    case "text":
      return (
        <Field label="Text" htmlFor="text" error={errors.text} hint="Any plain text: notes, serial numbers, instructions.">
          <textarea id="text" rows={5} className="input" placeholder="Type anything…" value={f("text")} onChange={change("text")} />
        </Field>
      );
    case "email":
      return (
        <div className="space-y-3">
          <Field label="Recipient email" htmlFor="to" error={errors.to}>
            <Text id="to" type="email" placeholder="hello@example.com" value={f("to")} onChange={change("to")} invalid={!!errors.to} />
          </Field>
          <Field label="Subject (optional)" htmlFor="subject">
            <Text id="subject" placeholder="Hello!" value={f("subject")} onChange={change("subject")} />
          </Field>
          <Field label="Message (optional)" htmlFor="body">
            <textarea id="body" rows={3} className="input" placeholder="Pre-filled message body" value={f("body")} onChange={change("body")} />
          </Field>
        </div>
      );
    case "phone":
      return (
        <Field label="Phone number" htmlFor="phone" error={errors.phone} hint="Scanners dial this number instantly.">
          <Text id="phone" type="tel" inputMode="tel" placeholder="+1 555 123 4567" value={f("phone")} onChange={change("phone")} invalid={!!errors.phone} />
        </Field>
      );
    case "sms":
      return (
        <div className="space-y-3">
          <Field label="Phone number" htmlFor="phone" error={errors.phone}>
            <Text id="phone" type="tel" inputMode="tel" placeholder="+1 555 123 4567" value={f("phone")} onChange={change("phone")} invalid={!!errors.phone} />
          </Field>
          <Field label="Message (optional)" htmlFor="message">
            <textarea id="message" rows={3} className="input" placeholder="Pre-filled SMS text" value={f("message")} onChange={change("message")} />
          </Field>
        </div>
      );
    case "whatsapp":
      return (
        <div className="space-y-3">
          <Field label="WhatsApp number (with country code)" htmlFor="phone" error={errors.phone} hint="Digits only after the country code, e.g. +92 300 1234567.">
            <Text id="phone" type="tel" inputMode="tel" placeholder="+92 300 1234567" value={f("phone")} onChange={change("phone")} invalid={!!errors.phone} />
          </Field>
          <Field label="Pre-filled message (optional)" htmlFor="message">
            <textarea id="message" rows={3} className="input" placeholder="Hi! I'd like to know more about…" value={f("message")} onChange={change("message")} />
          </Field>
        </div>
      );
    case "wifi":
      return (
        <div className="space-y-3">
          <Field label="Network name (SSID)" htmlFor="ssid" error={errors.ssid}>
            <Text id="ssid" placeholder="MyHomeWiFi" value={f("ssid")} onChange={change("ssid")} invalid={!!errors.ssid} />
          </Field>
          <Field label="Password" htmlFor="password" hint="Leave blank for open networks.">
            <Text id="password" placeholder="••••••••" value={f("password")} onChange={change("password")} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Encryption" htmlFor="encryption">
              <select id="encryption" className="input" value={f("encryption") || "WPA"} onChange={change("encryption")}>
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None (open)</option>
              </select>
            </Field>
            <Field label="Hidden network" htmlFor="hidden">
              <select id="hidden" className="input" value={f("hidden") || "false"} onChange={change("hidden")}>
                <option value="false">No</option>
                <option value="true">Yes</option>
              </select>
            </Field>
          </div>
        </div>
      );
    case "vcard":
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Full name" htmlFor="name" error={errors.name}>
              <Text id="name" placeholder="Ada Lovelace" value={f("name")} onChange={change("name")} invalid={!!errors.name} />
            </Field>
          </div>
          <Field label="Phone" htmlFor="vphone">
            <Text id="vphone" type="tel" placeholder="+1 555 123 4567" value={f("phone")} onChange={change("phone")} />
          </Field>
          <Field label="Email" htmlFor="vemail">
            <Text id="vemail" type="email" placeholder="ada@example.com" value={f("email")} onChange={change("email")} />
          </Field>
          <Field label="Company" htmlFor="company">
            <Text id="company" placeholder="Analytical Engines Ltd" value={f("company")} onChange={change("company")} />
          </Field>
          <Field label="Website" htmlFor="vwebsite">
            <Text id="vwebsite" placeholder="https://example.com" value={f("website")} onChange={change("website")} />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Address" htmlFor="address">
              <Text id="address" placeholder="12 St James's Square, London" value={f("address")} onChange={change("address")} />
            </Field>
          </div>
        </div>
      );
    case "location":
      return (
        <Field label="Address or coordinates" htmlFor="query" error={errors.query} hint="Paste a Google Maps link, an address, or lat,lng (e.g. 24.8607,67.0011).">
          <Text id="query" placeholder="Eiffel Tower, Paris" value={f("query")} onChange={change("query")} invalid={!!errors.query} />
        </Field>
      );
    case "social":
      return (
        <div className="space-y-3">
          <Field label="Platform" htmlFor="platform">
            <select id="platform" className="input" value={f("platform") || "instagram"} onChange={change("platform")}>
              {SOCIAL_PLATFORMS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
          </Field>
          <Field label="Username or handle" htmlFor="handle" error={errors.handle} hint="Just the handle — no full URL needed.">
            <Text id="handle" placeholder="@yourbrand" value={f("handle")} onChange={change("handle")} invalid={!!errors.handle} />
          </Field>
        </div>
      );
    case "event":
      return (
        <div className="space-y-3">
          <Field label="Event title" htmlFor="title" error={errors.title}>
            <Text id="title" placeholder="Product launch" value={f("title")} onChange={change("title")} invalid={!!errors.title} />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Starts" htmlFor="start" error={errors.start}>
              <Text id="start" type="datetime-local" value={f("start")} onChange={change("start")} invalid={!!errors.start} />
            </Field>
            <Field label="Ends (optional)" htmlFor="end">
              <Text id="end" type="datetime-local" value={f("end")} onChange={change("end")} />
            </Field>
          </div>
          <Field label="Location (optional)" htmlFor="loc">
            <Text id="loc" placeholder="Hall 3, Convention Centre" value={f("location")} onChange={change("location")} />
          </Field>
          <Field label="Description (optional)" htmlFor="desc">
            <textarea id="desc" rows={2} className="input" value={f("description")} onChange={change("description")} />
          </Field>
        </div>
      );
    case "payment":
      return (
        <div className="space-y-3">
          <Field label="Crypto address or payment link" htmlFor="address" error={errors.address} hint="Bitcoin, Ethereum, Solana or any https payment page.">
            <Text id="address" placeholder="bc1q… or https://buy.stripe.com/…" value={f("address")} onChange={change("address")} invalid={!!errors.address} />
          </Field>
          <Field label="Coin (for raw addresses)" htmlFor="coin">
            <select id="coin" className="input" value={f("coin") || "bitcoin"} onChange={change("coin")}>
              <option value="bitcoin">Bitcoin</option>
              <option value="ethereum">Ethereum</option>
              <option value="solana">Solana</option>
              <option value="litecoin">Litecoin</option>
            </select>
          </Field>
        </div>
      );
  }
}
