import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { z } from "zod";
import { clientIp, isSameOrigin, json, rateLimit, readJson, tooLarge, tooMany } from "@/lib/server/guard";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/server/session";

const body = z.object({ username: z.string().max(200), password: z.string().max(200) });

/** Hash first so both buffers have equal length: no length leak, constant-time compare. */
function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ ok: false, error: "הבקשה נדחתה" }, 403);

  // Per-IP limit plus a global one: the X-Forwarded-For header is client-controlled without a trusted proxy,
  // and there is a single admin user, so a global cap is safe.
  const limit = rateLimit(`login:${clientIp(request)}`, 5, 60_000);
  if (!limit.ok) return tooMany(limit.retryAfter);
  const global = rateLimit("login:all", 20, 10 * 60_000);
  if (!global.ok) return tooMany(global.retryAfter);

  const raw = await readJson(request);
  if (raw === "too-large") return tooLarge();
  const parsed = body.safeParse(raw);
  if (!parsed.success) return json({ ok: false, error: "הבקשה לא תקינה" }, 400);

  const user = process.env.ADMIN_USERNAME;
  const pass = process.env.ADMIN_PASSWORD;
  if (!user || !pass) return json({ ok: false, error: "הכניסה לא הוגדרה בשרת" }, 500);

  const okUser = safeEqual(parsed.data.username, user);
  const okPass = safeEqual(parsed.data.password, pass);
  if (!(okUser && okPass)) return json({ ok: false, error: "שם המשתמש או הסיסמה שגויים" }, 401);

  (await cookies()).set(SESSION_COOKIE, await createSessionToken(user), sessionCookieOptions);
  return json({ ok: true });
}
