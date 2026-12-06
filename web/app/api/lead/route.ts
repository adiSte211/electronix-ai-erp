import { z } from "zod";
import { LEAD_HONEYPOT_FIELD, leadSchema } from "@/lib/schemas/lead";
import { clientIp, isSameOrigin, json, rateLimit, readJson, tooMany } from "@/lib/server/guard";
import { createRecord, getLeadProductOptions, N8nError } from "@/lib/server/n8n";

/** POST /api/lead — public landing-page form. Same thank-you for duplicates (never reveals an existing email). */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return json({ ok: false, error: "הבקשה נדחתה" }, 403);

  const limit = rateLimit(`lead:${clientIp(request)}`, 5, 10 * 60_000);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await readJson(request);
  if (body === "too-large") return json({ ok: false, error: "הבקשה גדולה מדי" }, 413);
  if (!body) return json({ ok: false, error: "הבקשה לא תקינה" }, 400);

  // Honeypot filled -> pretend success, store nothing.
  const honeypot = body[LEAD_HONEYPOT_FIELD];
  if (typeof honeypot === "string" && honeypot.trim() !== "") return json({ ok: true });

  const parsed = leadSchema.safeParse(body);
  if (!parsed.success) {
    return json({ ok: false, error: "חלק מהפרטים חסרים או לא תקינים", fieldErrors: z.flattenError(parsed.error).fieldErrors }, 400);
  }
  const lead = parsed.data;

  if (!(await getLeadProductOptions()).includes(lead.product)) {
    return json({ ok: false, error: "חלק מהפרטים לא תקינים", fieldErrors: { product: ["נא לבחור מוצר מהרשימה"] } }, 400);
  }

  // Fail closed: a consent record without a policy version is not a valid consent record.
  const policyVersion = process.env.PRIVACY_POLICY_VERSION?.trim();
  if (!policyVersion) {
    console.error("[lead] PRIVACY_POLICY_VERSION is not set");
    return json({ ok: false, error: "לא הצלחנו לשמור את הפרטים. נסו שוב מאוחר יותר." }, 500);
  }

  try {
    await createRecord("Leads", {
      Name: lead.fullName,
      Email: lead.email,
      Phone: lead.phone,
      Product: lead.product,
      Source: "דף נחיתה",
      MarketingConsent: lead.marketingConsent,
      PrivacyConsentAt: new Date().toISOString(),
      PolicyVersion: policyVersion,
    });
  } catch (err) {
    // Never show n8n/Airtable error text to the public: fixed message, details in the server log only.
    console.error("[lead] n8n create failed:", err instanceof N8nError ? `${err.kind}: ${err.message}` : "unknown");
    return json({ ok: false, error: "לא הצלחנו לשמור את הפרטים. נסו שוב בעוד רגע." }, 502);
  }
  return json({ ok: true });
}
