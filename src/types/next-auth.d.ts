import type { DefaultSession } from "next-auth";
import type { Plan } from "@/lib/db";

declare module "next-auth" {
  interface Session {
    user: { id: string; plan: Plan } & DefaultSession["user"];
  }
  interface User {
    id: string;
  }
}
declare module "next-auth/jwt" {
  interface JWT {
    uid?: string;
  }
}
