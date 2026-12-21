import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import { getToken } from "next-auth/jwt";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { isDatabaseUnavailable, users, type Plan } from "./db";
import { authSecret } from "./secret";

export const authOptions: NextAuthOptions = {
  // Undefined in production when unset: NextAuth then refuses to run, which is the
  // correct behaviour for a host that cannot verify anyone.
  secret: authSecret,
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  pages: { signIn: "/signin" },
  providers: [
    ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? [GoogleProvider({ clientId: process.env.GOOGLE_CLIENT_ID, clientSecret: process.env.GOOGLE_CLIENT_SECRET })]
      : []),
    CredentialsProvider({
      name: "Email",
      credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
      async authorize(creds) {
        if (!creds?.email || !creds.password) return null;
        const user = users.byEmail(String(creds.email));
        if (!user?.password_hash) return null; // unknown user or OAuth-only account
        const ok = await bcrypt.compare(String(creds.password), user.password_hash);
        if (!ok) return null;
        return { id: user.id, name: user.name, email: user.email, image: user.image };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // No database adapter on purpose: we keep a local profile row with minimal data.
      if (account?.provider === "google") {
        if (!user.email) return false;
        const row = users.upsertOAuth({ email: user.email, name: user.name, image: user.image });
        user.id = row.id;
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) token.uid = user.id;
      if (!token.uid && token.email) token.uid = users.byEmail(token.email)?.id;
      return token;
    },
    async session({ session, token }) {
      const uid = (token.uid as string) || "";
      session.user.id = uid;
      const row = uid ? users.byId(uid) : undefined;
      session.user.plan = (row?.plan as Plan) || "free";
      session.user.name = row?.name ?? session.user.name;
      return session;
    },
  },
};

export interface SessionUser { id: string; email?: string | null; name?: string | null; plan: Plan }

/**
 * Server-side session helper. Returns null when signed out.
 *
 * Pass the incoming `Request` from route handlers: inside a normal request the
 * NextAuth session is read from the framework context, and outside it (unit
 * tests, background jobs) we fall back to decoding the session JWT.
 */
export async function getSessionUser(req?: Request): Promise<SessionUser | null> {
  try {
    return await readSessionUser(req);
  } catch (error) {
    // No database means no session can be verified — that is "signed out", not
    // an error page. Any other failure is a real bug and must surface.
    if (isDatabaseUnavailable(error)) return null;
    throw error;
  }
}

async function readSessionUser(req?: Request): Promise<SessionUser | null> {
  // No signing secret means no token can be verified. That is a signed-out
  // visitor, not an error page — /api/health explains the configuration gap.
  if (!authSecret) return null;
  let id: string | undefined;
  if (!req) {
    const session = await getServerSession(authOptions);
    id = session?.user?.id;
  } else {
    try {
      const session = await getServerSession(authOptions);
      id = session?.user?.id;
    } catch {
      // No request storage (e.g. called from a test) — decode the cookie instead.
    }
    if (!id) {
      const cookieHeader = req.headers.get("cookie") || "";
      const jar: Record<string, string> = {};
      for (const part of cookieHeader.split(";")) {
        const [k, ...v] = part.trim().split("=");
        if (k) jar[k] = decodeURIComponent(v.join("="));
      }
      try {
        const token = await getToken({ req: { headers: req.headers, cookies: jar } as never, secret: authOptions.secret });
        id = (token?.uid as string) || (token?.email ? users.byEmail(String(token.email))?.id : undefined);
      } catch {
        return null;
      }
    }
  }
  if (!id) return null;
  const row = users.byId(id);
  if (!row) return null;
  return { id: row.id, email: row.email, name: row.name, plan: row.plan };
}
