import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What EasyQR stores, what it never stores, and the choices you have. Static QR content never leaves your browser.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="container-x max-w-3xl py-12 prose-blog">
      <h1>Privacy policy</h1>
      <p className="text-sm text-zinc-500">Last updated: 19 December 2026</p>

      <h2>The short version</h2>
      <ul>
        <li>Static QR codes are generated in your browser. Their content is <strong>never uploaded</strong>.</li>
        <li>We store an account only if you create one (name, email, hashed password).</li>
        <li>Dynamic scans are counted with a <strong>salted hash</strong> of your IP — never the raw address.</li>
        <li>We do not sell, rent or share personal data. There are no advertising trackers in the generator.</li>
      </ul>

      <h2>What we collect</h2>
      <h3>Without an account</h3>
      <p>
        Nothing that identifies you. The generator runs entirely client-side, so the URL, Wi-Fi password or contact details you
        encode never reach our servers. Our hosting provider keeps short-lived access logs (IP, user agent) for security and abuse
        prevention, as every web server does.
      </p>
      <h3>With an account</h3>
      <ul>
        <li><strong>Email address</strong> (and name/avatar if you sign in with Google) to identify your account.</li>
        <li><strong>Password hash</strong> — bcrypt with a per-user salt. We never see your password.</li>
        <li><strong>Saved QR codes</strong> — the data and style you explicitly choose to save.</li>
        <li><strong>Payment data</strong> — none. The service takes no payments, so we hold no card details and no billing identifiers.</li>
      </ul>
      <h3>Dynamic QR scans</h3>
      <p>
        When someone scans a dynamic code we record: a timestamp, the code’s ID, coarse country/city derived from CDN headers, a
        user-agent category (device, OS, browser) and a keyed hash of the IP address. The hash uses a server-side secret, so it
        cannot be reversed or matched against another service.
      </p>

      <h2>Do Not Track</h2>
      <p>
        If a visitor sends <code>DNT: 1</code> or <code>Sec-GPC: 1</code>, the scan is still counted in the total but no location,
        device or IP hash is stored. We consider privacy signals a preference, not a suggestion.
      </p>

      <h2>Cookies</h2>
      <ul>
        <li><strong>Essential:</strong> a session cookie when you sign in, and a short-lived unlock cookie for password-protected links.</li>
        <li><strong>Optional:</strong> none are set today. The cookie banner records whether you would accept aggregate, cookieless analytics, so that preference is respected if they are switched on.</li>
      </ul>

      <h2>The mailing list</h2>
      <p>
        Signing up for the newsletter stores one thing: your email address, the date, and which form you used (site
        footer or the newsletter page). Signup is single opt-in, so the address is subscribed immediately, and every
        email contains a one-click unsubscribe link. If you unsubscribe we keep the address on a suppression list so a
        later import cannot add you back — nothing else is stored about you, and the list is never sold, shared or
        used for anything except the letter itself. Ask us at any time and we will delete the record entirely.
      </p>

      <h2>Your rights</h2>
      <p>
        You can export your codes, delete individual codes, or delete your whole account at any time by emailing{" "}
        <a href="mailto:privacy@easyqr.app">privacy@easyqr.app</a>. Account deletion removes your codes, folders, presets and scan
        events within 7 days, and billing records are retained only as long as tax law requires. If you are in the EU/UK you also
        have the right to lodge a complaint with your supervisory authority.
      </p>

      <h2>Sub-processors</h2>
      <ul>
        <li><strong>Hosting:</strong> Vercel (edge and serverless).</li>
        <li><strong>Database:</strong> Neon/Supabase Postgres, region chosen at deployment.</li>
        <li><strong>Payments:</strong> Stripe, only if you subscribe.</li>
        <li><strong>Auth:</strong> Google Sign-In, only if you choose that button.</li>
      </ul>

      <h2>Children</h2>
      <p>EasyQR is not directed at children under 13 and we do not knowingly collect their data.</p>

      <h2>Contact</h2>
      <p>
        Questions or a data request: <a href="mailto:privacy@easyqr.app">privacy@easyqr.app</a>. See also our{" "}
        <Link href="/terms">terms of service</Link>.
      </p>
    </div>
  );
}
