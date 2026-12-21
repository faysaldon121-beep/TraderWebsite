export type Plan = "free" | "pro";
export const LIMITS: Record<Plan, { dynamic: number; bulk: number; scans: number }> = {
  free: { dynamic: 3, bulk: 20, scans: 1000 },
  pro: { dynamic: Infinity, bulk: 1000, scans: Infinity },
};
export function planOf(userPlan: string | null | undefined): Plan {
  return userPlan === "pro" ? "pro" : "free";
}
