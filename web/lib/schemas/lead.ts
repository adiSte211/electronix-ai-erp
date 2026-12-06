import { z } from "zod";
import { formatIsraeliMobile, isIsraeliMobile } from "@/lib/phone";

/**
 * Public lead form schema — shared by the landing page (live validation) and POST /api/lead.
 * Error messages are user-facing Hebrew and explain how to fix the field.
 */

/** Name of the hidden honeypot input. Real visitors never fill it. */
export const LEAD_HONEYPOT_FIELD = "hp_confirm";

export const leadSchema = z.object({
  fullName: z
    .string({ error: "נא למלא שם מלא" })
    .trim()
    .min(2, "נא למלא שם מלא (לפחות 2 אותיות)")
    .max(80, "השם ארוך מדי (עד 80 תווים)")
    .regex(/^[\p{L}\p{M}\s'"׳״.\-]+$/u, "השם יכול לכלול אותיות, רווחים, מקף וגרש בלבד"),
  phone: z
    .string({ error: "נא למלא מספר טלפון נייד" })
    .trim()
    .min(1, "נא למלא מספר טלפון נייד")
    .refine(isIsraeliMobile, "נא למלא מספר נייד ישראלי, למשל 050-1234567")
    .transform(formatIsraeliMobile),
  email: z
    .string({ error: "נא למלא כתובת מייל" })
    .trim()
    .min(1, "נא למלא כתובת מייל")
    .max(254, "כתובת המייל ארוכה מדי")
    .toLowerCase()
    // Quotes and backslashes would reach Airtable formulas in WF2/WF4, so they are rejected too.
    .refine((v) => z.email().safeParse(v).success && !/['"`\\]/.test(v), "כתובת המייל לא תקינה, למשל name@example.com"),
  // Membership in the live in-stock list is checked on the server (POST /api/lead).
  product: z.string({ error: "נא לבחור מוצר מהרשימה" }).trim().min(1, "נא לבחור מוצר מהרשימה").max(120, "נא לבחור מוצר מהרשימה"),
  privacyConsent: z.literal(true, {
    error: "כדי לשלוח את הפרטים יש לאשר את מדיניות הפרטיות",
  }),
  marketingConsent: z.boolean({ error: "ערך לא תקין בהסכמה לדיוור" }).default(false),
});

/** Raw values as typed in the form. */
export type LeadFormValues = {
  fullName: string;
  phone: string;
  email: string;
  product: string;
  privacyConsent: boolean;
  marketingConsent: boolean;
};

/** Parsed, normalised values (phone as 050-1234567, email lower-case). */
export type LeadInput = z.output<typeof leadSchema>;

export type LeadField = keyof LeadFormValues;

/** Validate one field for live feedback; returns the first Hebrew error or null. */
export function validateLeadField(field: LeadField, value: unknown): string | null {
  const result = leadSchema.shape[field].safeParse(value);
  return result.success ? null : (result.error.issues[0]?.message ?? "ערך לא תקין");
}
