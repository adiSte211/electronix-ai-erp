import { isSameOrigin, json, rateLimit, readJson, tooLarge, tooMany } from "@/lib/server/guard";
import { invalidate, type ListTable } from "@/lib/server/n8n";
import { hasSession } from "@/lib/server/session";

const TABLES: readonly ListTable[] = ["Customers", "Leads", "Orders", "Invoices", "Products", "Tasks"];

/**
 * Expires cached lists. Body `{ tables?: string[] }`; without it only the dashboard tables
 * (Invoices, Leads, Tasks) are expired, to protect the Airtable API quota.
 */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ ok: false, error: "הבקשה נדחתה" }, 403);
  if (!(await hasSession())) return json({ ok: false, error: "נדרשת כניסה למערכת" }, 401);
  const limit = rateLimit("admin-refresh", 6, 60_000);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await readJson(request);
  if (body === "too-large") return tooLarge();
  const asked = Array.isArray(body?.tables) ? body.tables : [];
  const tables = asked.filter((t): t is ListTable => TABLES.includes(t as ListTable));
  invalidate(...(tables.length ? tables : (["Invoices", "Leads", "Tasks"] as ListTable[])));
  return json({ ok: true });
}
