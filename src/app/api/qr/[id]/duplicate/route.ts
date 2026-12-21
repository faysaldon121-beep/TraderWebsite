import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { qrCodes, users } from "@/lib/db";
import { csrfCheck } from "@/lib/security";

/** Duplicate a saved code. Dynamic codes are copied as *static* clones so the
 *  original short link keeps pointing at exactly one record. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!csrfCheck(req)) return NextResponse.json({ error: "Cross-origin request blocked" }, { status: 403 });
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const row = qrCodes.byId(id);
  if (!row || row.user_id !== user.id) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (users.countQr(user.id) >= 200) return NextResponse.json({ error: "Saved code limit reached" }, { status: 403 });

  const copy = qrCodes.create({
    user_id: user.id, name: `${row.name} (copy)`, type: row.type, data: row.data, style: row.style,
    is_dynamic: 0, folder_id: row.folder_id,
  });
  return NextResponse.json({ id: copy.id }, { status: 201 });
}
