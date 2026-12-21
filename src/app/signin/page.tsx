import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import SignInForm from "./signin-form";

export const metadata: Metadata = { title: "Sign in", description: "Sign in to save QR codes, create dynamic links and view scan analytics.", robots: { index: false, follow: false } };

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const user = await getSessionUser();
  if (user) redirect("/dashboard");
  const { next } = await searchParams;
  return (
    <div className="container-x flex min-h-[80vh] items-center justify-center py-12">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">Welcome to EasyQR</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            An account is optional — you only need one to save codes, edit links after printing and see analytics.
          </p>
        </div>
        <SignInForm next={next || "/dashboard"} googleEnabled={!!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)} />
        <p className="mt-4 text-center text-xs text-zinc-500">
          By continuing you agree to our <a href="/terms" className="underline">terms</a> and <a href="/privacy" className="underline">privacy policy</a>.
        </p>
      </div>
    </div>
  );
}
