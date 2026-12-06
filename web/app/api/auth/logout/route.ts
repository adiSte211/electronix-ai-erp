import { cookies } from "next/headers";
import { isSameOrigin, json } from "@/lib/server/guard";
import { hasSession, revokeSessions, SESSION_COOKIE } from "@/lib/server/session";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ ok: false, error: "הבקשה נדחתה" }, 403);
  if (await hasSession()) revokeSessions(); // invalidates every token issued so far
  (await cookies()).delete(SESSION_COOKIE);
  return json({ ok: true });
}
