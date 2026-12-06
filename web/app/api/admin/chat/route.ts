import { z } from "zod";
import { isSameOrigin, json, rateLimit, readJson, tooLarge, tooMany } from "@/lib/server/guard";
import { chat, N8nError } from "@/lib/server/n8n";
import { hasSession } from "@/lib/server/session";

const body = z.object({ message: z.string().trim().min(1, "נא לכתוב שאלה").max(500, "השאלה ארוכה מדי (עד 500 תווים)") });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ ok: false, error: "הבקשה נדחתה" }, 403);
  if (!(await hasSession())) return json({ ok: false, error: "נדרשת כניסה למערכת" }, 401);
  const limit = rateLimit("chat", 20, 60_000);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const raw = await readJson(request);
  if (raw === "too-large") return tooLarge();
  const parsed = body.safeParse(raw);
  if (!parsed.success) return json({ ok: false, error: parsed.error.issues[0]?.message ?? "הבקשה לא תקינה" }, 400);

  try {
    return json({ ok: true, reply: await chat(parsed.data.message) });
  } catch (err) {
    const e = err instanceof N8nError ? err : null;
    console.error("[chat] failed:", e?.kind ?? "unknown");
    return json(
      { ok: false, error: e?.kind === "timeout" ? "העוזר לא ענה בזמן. נסו שוב או נסחו שאלה קצרה יותר." : (e?.message ?? "לא התקבלה תשובה מהעוזר. נסו שוב בעוד רגע.") },
      e?.kind === "timeout" ? 504 : 502,
    );
  }
}
