import type { Metadata } from "next";
import { Suspense } from "react";
import SignInForm from "./signin-form";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to save QR codes, create dynamic links and view scan analytics.", robots: { index: false, follow: false } };

/**
 * Statically renderable: the "already signed in?" redirect happens in the client
 * form, so this page does not import the database and therefore cannot 500 on a
 * runtime that has none. Sign-in itself still needs a server.
 */
export default function SignInPage() {
  return (
    <div className="container-x flex min-h-[70vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <p className="eyebrow">Account</p>
          <h1 className="mt-3 text-2xl">Sign in to EasyQR</h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            An account is optional — you only need one to save codes, edit links after printing and see analytics.
          </p>
        </div>
        <Suspense fallback={<div className="h-64 rounded-lg border border-zinc-200 dark:border-zinc-800" />}>
          <SignInForm googleEnabled={!!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)} />
        </Suspense>
        <p className="mt-4 text-xs text-zinc-500">
          By continuing you agree to our{" "}
          <a href="/terms" className="underline underline-offset-4">terms</a> and{" "}
          <a href="/privacy" className="underline underline-offset-4">privacy policy</a>.
        </p>
      </div>
    </div>
  );
}
