/**
 * Small value helpers shared by the newsletter storage paths.
 *
 * Kept separate from `db.ts` so the D1 path never has to import the SQLite
 * module just to generate a token — on an edge runtime that import is the thing
 * that used to break the whole page.
 */
import crypto from "node:crypto";

/** URL-safe, unguessable unsubscribe token (18 bytes ≈ 24 characters). */
export const createToken = () => crypto.randomBytes(18).toString("base64url");

export const nowIso = () => new Date().toISOString();
