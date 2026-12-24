import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { formatQrData, validatePayload, isValidUrl, isValidEmail, isValidPhone, type QrPayload } from "../src/lib/qr-data";
import { contrastWarnings, contrastRatio, DEFAULT_STYLE } from "../src/lib/qr-style";

const fmt = (type: QrPayload["type"], fields: Record<string, string>) => formatQrData({ type, fields });

describe("QR payload formatting — every type", () => {
  test("url is encoded verbatim", () => {
    assert.equal(fmt("url", { url: "https://example.com/a?b=1" }), "https://example.com/a?b=1");
  });

  test("text keeps newlines and unicode", () => {
    assert.equal(fmt("text", { text: "line 1\nline 2 ✓" }), "line 1\nline 2 ✓");
  });

  test("email builds mailto with encoded subject and body", () => {
    const out = fmt("email", { to: "a@b.com", subject: "Hi there", body: "Line & more" });
    assert.ok(out.startsWith("mailto:a@b.com?"));
    assert.ok(out.includes("subject=Hi+there"));
    assert.ok(out.includes("body=Line+%26+more"));
  });

  test("email without subject/body is a bare mailto", () => {
    assert.equal(fmt("email", { to: "a@b.com" }), "mailto:a@b.com");
  });

  test("phone uses tel:", () => {
    assert.equal(fmt("phone", { phone: "+1 555 123 4567" }), "tel:+1 555 123 4567");
  });

  test("sms encodes the body", () => {
    assert.equal(fmt("sms", { phone: "+15551234567", message: "Hi & bye" }), "sms:+15551234567?&body=Hi%20%26%20bye");
  });

  test("whatsapp strips formatting from the number", () => {
    assert.equal(fmt("whatsapp", { phone: "+92 300-123 4567", message: "Hello" }), "https://wa.me/923001234567?text=Hello");
  });

  test("wifi includes encryption, password and hidden flag", () => {
    assert.equal(fmt("wifi", { ssid: "Cafe", password: "latte", encryption: "WPA" }), "WIFI:T:Cafe;S:WPA;P:latte;;");
    assert.equal(fmt("wifi", { ssid: "Cafe", password: "latte", encryption: "WPA", hidden: "true" }), "WIFI:T:Cafe;S:WPA;P:latte;H:true;;");
  });

  test("wifi omits password for open networks", () => {
    assert.equal(fmt("wifi", { ssid: "Open", password: "", encryption: "nopass" }), "WIFI:T:Open;S:nopass;;");
  });

  test("wifi escapes special characters in SSID and password", () => {
    const out = fmt("wifi", { ssid: "My;Net", password: "p:a,ss\\word", encryption: "WPA" });
    assert.equal(out, "WIFI:T:My\\;Net;S:WPA;P:p\\:a\\,ss\\\\word;;");
  });

  test("vcard contains the required fields and escapes separators", () => {
    const out = fmt("vcard", { name: "Ada Lovelace", phone: "+15550100", email: "ada@example.com", company: "Engines, Ltd", website: "https://ada.dev", address: "12 Square; London" });
    assert.ok(out.startsWith("BEGIN:VCARD\nVERSION:3.0\nFN:Ada Lovelace"));
    assert.ok(out.includes("TEL;TYPE=CELL:+15550100"));
    assert.ok(out.includes("EMAIL:ada@example.com"));
    assert.ok(out.includes("ORG:Engines\\, Ltd"));
    assert.ok(out.includes("ADR:;;12 Square\\; London;;;;"));
    assert.ok(out.endsWith("END:VCARD"));
  });

  test("vcard omits empty optional fields", () => {
    assert.equal(fmt("vcard", { name: "Solo" }), "BEGIN:VCARD\nVERSION:3.0\nFN:Solo\nEND:VCARD");
  });

  test("location: coordinates become geo:, text becomes a Maps search", () => {
    assert.equal(fmt("location", { query: "24.8607,67.0011" }), "geo:24.8607,67.0011");
    assert.equal(fmt("location", { query: "Eiffel Tower" }), "https://www.google.com/maps/search/?api=1&query=Eiffel%20Tower");
  });

  test("social handles build the right profile URL per platform", () => {
    assert.equal(fmt("social", { platform: "instagram", handle: "@brand" }), "https://instagram.com/brand");
    assert.equal(fmt("social", { platform: "x", handle: "brand" }), "https://x.com/brand");
    assert.equal(fmt("social", { platform: "linkedin", handle: "ada" }), "https://linkedin.com/in/ada");
    assert.equal(fmt("social", { platform: "youtube", handle: "@ada" }), "https://youtube.com/@ada");
    assert.equal(fmt("social", { platform: "tiktok", handle: "ada" }), "https://tiktok.com/@ada");
    assert.equal(fmt("social", { platform: "facebook", handle: "ada" }), "https://facebook.com/ada");
  });

  test("event produces an iCal VEVENT with UTC timestamps", () => {
    const out = fmt("event", { title: "Launch", start: "2026-12-01T10:00", end: "2026-12-01T11:30", location: "Hall 3" });
    assert.ok(out.includes("BEGIN:VEVENT"));
    assert.ok(out.includes("DTSTART:20261201T1000"));
    assert.ok(out.includes("DTEND:20261201T1130"));
    assert.ok(out.includes("LOCATION:Hall 3"));
    assert.ok(out.endsWith("END:VEVENT"));
  });

  test("payment keeps known schemes and prefixes raw addresses", () => {
    assert.equal(fmt("payment", { address: "bitcoin:bc1qxyz" }), "bitcoin:bc1qxyz");
    assert.equal(fmt("payment", { address: "bc1qxyz", coin: "bitcoin" }), "bitcoin:bc1qxyz");
    assert.equal(fmt("payment", { address: "0xabc", coin: "ethereum" }), "ethereum:0xabc");
    assert.equal(fmt("payment", { address: "https://buy.stripe.com/x" }), "https://buy.stripe.com/x");
  });
});

describe("Validation", () => {
  test("URL validator accepts http/https only", () => {
    assert.ok(isValidUrl("https://example.com"));
    assert.ok(isValidUrl("http://localhost:3000/x"));
    assert.ok(!isValidUrl("example.com"));
    assert.ok(!isValidUrl("javascript:alert(1)"));
    assert.ok(!isValidUrl("data:text/html,<script>"));
    assert.ok(!isValidUrl("ftp://example.com"));
  });

  test("email and phone validators", () => {
    assert.ok(isValidEmail("a@b.co"));
    assert.ok(!isValidEmail("a@b"));
    assert.ok(isValidPhone("+92 300 1234567"));
    assert.ok(isValidPhone("(555) 123-4567"));
    assert.ok(!isValidPhone("call me"));
  });

  test("required fields are reported per type", () => {
    assert.deepEqual(Object.keys(validatePayload({ type: "url", fields: {} })), ["url"]);
    assert.deepEqual(Object.keys(validatePayload({ type: "wifi", fields: {} })), ["ssid"]);
    assert.deepEqual(Object.keys(validatePayload({ type: "vcard", fields: {} })), ["name"]);
    assert.deepEqual(Object.keys(validatePayload({ type: "social", fields: {} })).sort(), ["handle", "platform"]);
    assert.deepEqual(Object.keys(validatePayload({ type: "event", fields: {} })).sort(), ["start", "title"]);
  });

  test("friendly messages for invalid values", () => {
    const e = validatePayload({ type: "url", fields: { url: "not-a-url" } });
    assert.match(e.url, /valid URL/i);
    assert.match(validatePayload({ type: "email", fields: { to: "nope" } }).to, /valid email/i);
    assert.match(validatePayload({ type: "whatsapp", fields: { phone: "abc" } }).phone, /valid phone/i);
  });

  test("valid payloads produce no errors", () => {
    const valid: QrPayload[] = [
      { type: "url", fields: { url: "https://a.co" } },
      { type: "wifi", fields: { ssid: "Net", password: "pw", encryption: "WPA" } },
      { type: "vcard", fields: { name: "A" } },
      { type: "payment", fields: { address: "bitcoin:bc1qxyz" } },
      { type: "event", fields: { title: "X", start: "2026-01-01T10:00" } },
    ];
    for (const p of valid) assert.deepEqual(validatePayload(p), {}, `unexpected errors for ${p.type}`);
  });
});

describe("Style & contrast safety", () => {
  test("black on white is high contrast and warning-free", () => {
    assert.ok(contrastRatio("#000000", "#ffffff") > 20);
    assert.deepEqual(contrastWarnings({ ...DEFAULT_STYLE, fg: "#000000", bg: "#ffffff" }), []);
  });

  test("low contrast colours are flagged", () => {
    const w = contrastWarnings({ ...DEFAULT_STYLE, fg: "#dddddd", bg: "#ffffff" });
    assert.ok(w.some((x) => /Low contrast/i.test(x)));
  });

  test("inverted colours are flagged", () => {
    const w = contrastWarnings({ ...DEFAULT_STYLE, fg: "#ffffff", bg: "#111111" });
    assert.ok(w.some((x) => /Inverted/i.test(x)));
  });

  test("logo without error correction H is flagged", () => {
    const w = contrastWarnings({ ...DEFAULT_STYLE, logo: "data:image/png;base64,x", errorLevel: "M" });
    assert.ok(w.some((x) => /error correction H/i.test(x)));
  });
});

describe("Gradient contrast (weakest stop wins)", () => {
  test("a failing gradient stop is caught even when the first stop is fine", () => {
    const brandViolet = "#7c3aed"; // 5.7:1 on white
    const cyan = "#06b6d4"; // 2.4:1 on white
    const w = contrastWarnings({ ...DEFAULT_STYLE, gradient: true, gradFrom: brandViolet, gradTo: cyan, bg: "#ffffff" });
    assert.ok(w.some((x) => /Low contrast .*2\.4:1/.test(x)), w.join(" | "));
    assert.ok(w.some((x) => x.includes(cyan)), "should name the offending stop");
  });

  test("a gradient where both stops pass is warning-free", () => {
    const w = contrastWarnings({ ...DEFAULT_STYLE, gradient: true, gradFrom: "#7c3aed", gradTo: "#0e7490", bg: "#ffffff" });
    assert.deepEqual(w, []);
  });
});

describe("Payment validation — real address formats", () => {
  const ok = (address: string) =>
    assert.deepEqual(validatePayload({ type: "payment", fields: { address, coin: "bitcoin" } }), {}, address);

  test("SegWit and Taproot bc1 addresses are accepted (the placeholder invites them)", () => {
    ok("bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq");
    ok("bc1p" + "q".repeat(58));
    ok("bitcoin:bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq");
  });

  test("legacy, Litecoin, Ethereum and Solana raw addresses are accepted", () => {
    ok("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa");
    ok("ltc1" + "q".repeat(38));
    ok("0x" + "a".repeat(40));
    ok("7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU");
    ok("https://buy.stripe.com/x");
  });

  test("nonsense is still rejected", () => {
    for (const address of ["not an address", "bc1q", "0x1234", ""]) {
      const errors = validatePayload({ type: "payment", fields: { address } });
      assert.ok(Object.keys(errors).length > 0, `should reject ${address}`);
    }
  });

  test("raw bc1 address gets the bitcoin: prefix", () => {
    assert.equal(fmt("payment", { address: "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq", coin: "bitcoin" }),
      "bitcoin:bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq");
  });
});

describe("Finder eye contrast", () => {
  test("a pale eye ball is flagged even when the dots are fine", () => {
    const w = contrastWarnings({ ...DEFAULT_STYLE, fg: "#000000", bg: "#ffffff", eyeBallColor: "#eeeeee" });
    assert.ok(w.some((x) => /Low contrast/i.test(x) && x.includes("#eeeeee")), w.join(" | "));
  });
});
