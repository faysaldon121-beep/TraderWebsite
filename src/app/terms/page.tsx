import type { Metadata } from "next";
import Link from "next/link";
import { AUTHOR } from "@/lib/author";

export const metadata: Metadata = {
  title: "Terms of service",
  description: "The rules for using EasyQR: what you may encode, how dynamic links behave, and the limits of our liability.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="container-x max-w-3xl py-12 prose-blog">
      <h1>Terms of service</h1>
      <p className="text-sm text-zinc-500">Last updated: 19 December 2026</p>

      <h2>1. The service</h2>
      <p>
        EasyQR provides free static QR code generation and optional paid dynamic QR codes with analytics. Static codes are generated
        in your browser and have no server dependency. Dynamic codes rely on our redirect service.
      </p>

      <h2>2. Acceptable use</h2>
      <p>You may not use EasyQR to create codes that:</p>
      <ul>
        <li>link to malware, phishing pages, or credential-harvesting forms;</li>
        <li>impersonate a person, brand or public body;</li>
        <li>distribute illegal content, or content that infringes someone else’s rights;</li>
        <li>circumvent our rate limits, plan limits or security controls.</li>
      </ul>
      <p>
        Dynamic destinations are restricted to <code>http://</code> and <code>https://</code> URLs. <code>javascript:</code>,{" "}
        <code>data:</code> and <code>file:</code> schemes are rejected. We may disable any code that receives credible abuse reports,
        with or without notice.
      </p>

      <h2>3. Accounts</h2>
      <p>
        You are responsible for keeping your credentials safe and for activity under your account. You must be at least 13 years old
        (16 in the EEA/UK) to create an account.
      </p>

      <h2>4. Price</h2>
      <p>
        EasyQR is free to use. Every QR type, every download format and every export size is available without payment, and we
        never ask for card details. There is no trial, no expiry and no per-scan charge.
      </p>
      <p>
        If paid features are ever introduced, every code you have already generated will keep working exactly as it does now,
        and any future charge would be shown to you before you agreed to it.
      </p>

      <h2>5. Availability</h2>
      <p>
        We aim for high availability but the service is provided “as is”. Dynamic redirects are best-effort; we recommend static
        codes for anything that must work without internet infrastructure. We are not liable for losses caused by downtime,
        including reprinting costs.
      </p>

      <h2>6. Your content</h2>
      <p>
        You keep ownership of the content you encode and the codes you generate. You grant us the minimal licence needed to store
        and serve the codes you save. We do not use your content to train models or for advertising.
      </p>

      <h2>7. Liability</h2>
      <p>
        To the maximum extent permitted by law, our aggregate liability is limited to the amount you paid us in the twelve months
        before the claim (or $20 for free users).
      </p>

      <h2>8. Changes</h2>
      <p>We may update these terms; material changes are announced on this page with a new date. Continued use means acceptance.</p>

      <h2>9. Contact</h2>
      <p>
        Questions go to <a href={AUTHOR.mailto("EasyQR: terms question")}>{AUTHOR.email}</a>, or to the public issue
        tracker for anything that would help others — both are linked from the <Link href="/contact">contact page</Link>.
        Privacy details are in our <Link href="/privacy">privacy policy</Link>.
      </p>
    </div>
  );
}
