/**
 * Seed script — creates a demo account, saved codes, a dynamic code with
 * realistic scan events, and a brand preset.
 *
 * Usage: npm run db:seed
 * Safe to re-run: it clears only rows belonging to the demo user.
 */
import bcrypt from "bcryptjs";
import { db, qrCodes, users, subscribers, newsletters, presets } from "../src/lib/db";
import { DEFAULT_STYLE } from "../src/lib/qr-style";

const DEMO_EMAIL = "demo@easyqr.app";
const DEMO_PASSWORD = "demo-password-123";

function main() {
  const existing = users.byEmail(DEMO_EMAIL);
  if (existing) {
    db.prepare("DELETE FROM User WHERE id = ?").run(existing.id); // cascades codes/scans/presets
    console.log("• removed previous demo account");
  }

  const user = users.create({
    name: "Demo Maker",
    email: DEMO_EMAIL,
    passwordHash: bcrypt.hashSync(DEMO_PASSWORD, 10),
  });
  console.log(`✓ demo user ${DEMO_EMAIL} (password: ${DEMO_PASSWORD})`);

  const menu = qrCodes.create({
    user_id: user.id, name: "Cafe menu", type: "url",
    data: JSON.stringify({ url: "https://example.com/menu" }),
    style: JSON.stringify({ ...DEFAULT_STYLE, fg: "#4c1d95", dotStyle: "rounded", cornerStyle: "dot", frame: "scan-me", frameColor: "#4c1d95" }),
  });

  qrCodes.create({
    user_id: user.id, name: "Guest Wi-Fi", type: "wifi",
    data: JSON.stringify({ ssid: "CafeGuest", password: "espresso2026", encryption: "WPA", hidden: "false" }),
    style: JSON.stringify({ ...DEFAULT_STYLE, fg: "#0f172a" }),
  });

  qrCodes.create({
    user_id: user.id, name: "Table card — Ada", type: "vcard",
    data: JSON.stringify({ name: "Ada Lovelace", phone: "+15550100", email: "ada@example.com", company: "Analytical Engines" }),
    style: JSON.stringify({ ...DEFAULT_STYLE, logo: null, errorLevel: "H" }),
  });

  const dynamic = qrCodes.create({
    user_id: user.id, name: "Spring campaign", type: "url",
    data: JSON.stringify({ url: "https://example.com/spring" }),
    style: JSON.stringify({ ...DEFAULT_STYLE, fg: "#be123c", dotStyle: "extra-rounded", cornerStyle: "extra-rounded" }),
    is_dynamic: 1, short_code: "spring7", destination_url: "https://example.com/spring", is_active: 1,
  });

  // 240 scans spread over the last 30 days with a believable distribution.
  const countries = ["Pakistan", "United Arab Emirates", "United Kingdom", "United States", "Germany", "India"];
  const cities: Record<string, string[]> = {
    Pakistan: ["Islamabad", "Lahore", "Karachi"], "United Arab Emirates": ["Dubai", "Sharjah"],
    "United Kingdom": ["London", "Manchester"], "United States": ["New York", "Austin"],
    Germany: ["Berlin"], India: ["Mumbai", "Bengaluru"],
  };
  const devices = ["Mobile", "Mobile", "Mobile", "Desktop", "Tablet"];
  const oses = ["iOS", "Android", "Windows", "macOS", "Linux"];
  const browsers = ["Safari", "Chrome", "Chrome", "Firefox", "Edge"];
  const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];

  const insert = db.prepare(
    "INSERT INTO ScanEvent (id, qr_id, timestamp, country, city, device, os, browser, ip_hash) VALUES (?,?,?,?,?,?,?,?,?)"
  );
  const seedMany = db.transaction(() => {
    for (let i = 0; i < 240; i++) {
      const country = pick(countries);
      const daysAgo = Math.floor(Math.random() ** 0.7 * 30);
      const ts = new Date(Date.now() - daysAgo * 864e5 - Math.random() * 864e5).toISOString();
      insert.run(
        `seed-${i}`, dynamic.id, ts, country, pick(cities[country]),
        pick(devices), pick(oses), pick(browsers),
        `seedhash${Math.floor(Math.random() * 140)}`
      );
    }
  });
  seedMany();
  console.log(`✓ 1 dynamic code (/r/spring7) with 240 scan events`);

  presets.create(user.id, "Brand", JSON.stringify({ ...DEFAULT_STYLE, fg: "#b3400a", eyeColor: "#b3400a" }));
  console.log("✓ 3 static codes, 1 brand preset");
  // Newsletter demo data: three confirmed signups and one recorded send.
  const demoSubscribers = ["ada@example.com", "grace@example.com", "alan@example.com"];
  for (const [i, email] of demoSubscribers.entries()) {
    subscribers.subscribe({ email, source: i === 0 ? "footer" : "page" });
  }
  const sent = newsletters.create({
    subject: "What we learned printing 400 codes",
    body: "## The short version\n\nContrast below 4.5:1 failed on two phones out of three.\n\n- Cyan is a trap\n- 2 cm is the floor",
  });
  newsletters.markSent(sent.id, { recipientCount: demoSubscribers.length, outboxPath: "data/outbox/seed-summary.json" });
  console.log(`✓ ${demoSubscribers.length} demo subscribers, 1 recorded send`);

  console.log("\nDone. Sign in with demo@easyqr.app / demo-password-123");
  console.log("Newsletter admin: /dashboard/newsletter (set NEWSLETTER_ADMIN_EMAILS, or run in dev where it is open)");
  db.close();
}

main();
