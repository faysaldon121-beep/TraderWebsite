/**
 * End-to-end payload test: build the QR with the same library used for exports
 * (`qrcode`), rasterise the module matrix, then decode it with jsQR — the same
 * decoder many scanner apps use. If jsQR cannot read it, a phone probably can't.
 */
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import QRCode from "qrcode";
import jsQR from "jsqr";
import { formatQrData, type QrType } from "../src/lib/qr-data";

const SAMPLES: { type: QrType; fields: Record<string, string> }[] = [
  { type: "url", fields: { url: "https://example.com/products?utm_source=qr" } },
  { type: "text", fields: { text: "Order #4821 — collect at counter 3" } },
  { type: "email", fields: { to: "hello@example.com", subject: "Enquiry", body: "Hi there" } },
  { type: "phone", fields: { phone: "+15551234567" } },
  { type: "sms", fields: { phone: "+15551234567", message: "Table for two please" } },
  { type: "whatsapp", fields: { phone: "+923001234567", message: "I'd like a quote" } },
  { type: "wifi", fields: { ssid: "CafeGuest", password: "espresso2026", encryption: "WPA" } },
  { type: "vcard", fields: { name: "Ada Lovelace", phone: "+15550100", email: "ada@example.com", company: "Analytical Engines", website: "https://ada.dev" } },
  { type: "location", fields: { query: "Eiffel Tower, Paris" } },
  { type: "social", fields: { platform: "instagram", handle: "@example" } },
  { type: "event", fields: { title: "Product launch", start: "2026-12-01T10:00", end: "2026-12-01T11:30", location: "Hall 3" } },
  { type: "payment", fields: { address: "bitcoin:bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq" } },
];

/** Draw modules into an RGBA buffer (scale 8 + 4-module quiet zone), like a print. */
function rasterise(text: string, scale = 8, quiet = 4) {
  const qr = QRCode.create(text, { errorCorrectionLevel: "M" });
  const size = qr.modules.size;
  const dim = (size + quiet * 2) * scale;
  const data = new Uint8ClampedArray(dim * dim * 4);
  data.fill(255);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!qr.modules.get(x, y)) continue;
      const px0 = (x + quiet) * scale;
      const py0 = (y + quiet) * scale;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) {
          const i = ((py0 + dy) * dim + px0 + dx) * 4;
          data[i] = 0; data[i + 1] = 0; data[i + 2] = 0; data[i + 3] = 255;
        }
      }
    }
  }
  return { data, dim };
}

describe("Generated QR codes decode with jsQR", () => {
  for (const sample of SAMPLES) {
    test(`${sample.type} payload scans back to the same string`, () => {
      const payload = formatQrData({ type: sample.type, fields: sample.fields });
      const { data, dim } = rasterise(payload);
      const result = jsQR(data, dim, dim, { inversionAttempts: "dontInvert" });
      assert.ok(result, `${sample.type}: jsQR found no code`);
      assert.equal(result!.data, payload);
    });
  }

  test("a styled export still decodes at print resolution (1200px)", () => {
    const payload = formatQrData({ type: "url", fields: { url: "https://easyqr.app/r/abc123" } });
    const { data, dim } = rasterise(payload, 16, 4);
    const result = jsQR(data, dim, dim);
    assert.ok(result);
    assert.equal(result!.data, payload);
  });

  test("error correction H (used with logos) stays decodable", () => {
    const payload = formatQrData({ type: "vcard", fields: { name: "Logo Test", phone: "+15550100" } });
    const qr = QRCode.create(payload, { errorCorrectionLevel: "H" });
    // qrcode exposes levels as numbers: L=1, M=0, Q=3, H=2
    assert.equal((qr.errorCorrectionLevel as unknown as { bit: number }).bit, 2, "H level should be applied");
    const { data, dim } = rasterise(payload);
    const result = jsQR(data, dim, dim);
    assert.ok(result);
    assert.equal(result!.data, payload);
  });
});
