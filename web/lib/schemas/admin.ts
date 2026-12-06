import { z } from "zod";
import { formatIsraeliMobile, isIsraeliMobile } from "@/lib/phone";

/**
 * Admin create-form schemas, shared by the forms (live validation) and POST /api/admin/create.
 * All inputs are the raw strings typed in the form; outputs are normalised.
 */

export const VAT_RATE = 0.18;
export const DOC_TYPES = ["חשבונית מס", "קבלה", "חשבונית"] as const;

const text = (label: string, max: number) =>
  z.string().trim().min(1, `נא למלא ${label}`).max(max, `${label} ארוך מדי (עד ${max} תווים)`);

/** Characters that could inject HTML into generated documents or break escaping (`<`, `>`, backslash, backtick). */
const UNSAFE_TEXT = /[`\\<>]/;
/** Characters that could break Airtable formulas built from emails (WF2/WF4). */
export const FORMULA_CHARS = /['"`\\]/;

const optionalText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .max(max, `${label} ארוך מדי (עד ${max} תווים)`)
    .refine((v) => !UNSAFE_TEXT.test(v), `${label} כולל תווים שאינם מותרים`);

const optionalEmail = z
  .string()
  .trim()
  .max(254, "כתובת המייל ארוכה מדי")
  .refine((v) => v === "" || (z.email().safeParse(v).success && !FORMULA_CHARS.test(v)), "כתובת המייל לא תקינה, למשל name@example.com")
  .transform((v) => v.toLowerCase());

const optionalPhone = z
  .string()
  .trim()
  .refine((v) => v === "" || isIsraeliMobile(v), "נא למלא מספר נייד ישראלי, למשל 050-1234567")
  .transform((v) => (v === "" ? "" : formatIsraeliMobile(v)));

const name = z
  .string()
  .trim()
  .min(2, "נא למלא שם (לפחות 2 אותיות)")
  .max(80, "השם ארוך מדי (עד 80 תווים)")
  .regex(/^[\p{L}\p{M}\p{N}\s'׳״.\-]+$/u, "השם יכול לכלול אותיות, ספרות, רווחים, מקף וגרש בלבד");

export const customerSchema = z.object({
  name,
  email: optionalEmail,
  phone: optionalPhone,
  company: optionalText("שם החברה", 80),
  city: optionalText("העיר", 60),
});

export const adminLeadSchema = z.object({
  name,
  email: text("כתובת מייל", 254)
    .toLowerCase()
    .refine((v) => z.email().safeParse(v).success && !FORMULA_CHARS.test(v), "כתובת המייל לא תקינה, למשל name@example.com"),
  phone: optionalPhone,
  company: optionalText("שם החברה", 80),
  product: optionalText("שם המוצר", 120),
  notes: optionalText("ההערות", 500),
  marketingConsent: z.boolean(),
});

export const orderSchema = z.object({
  customerId: z.string().regex(/^CUST-\d{4}$/, "נא לבחור לקוח מהרשימה"),
  productId: z.string().regex(/^PRD-\d{3}$/, "נא לבחור מוצר מהרשימה"),
  quantity: z
    .string()
    .trim()
    .min(1, "נא למלא כמות")
    .regex(/^\d{1,2}$/, "הכמות צריכה להיות מספר שלם בין 1 ל-99")
    .transform(Number)
    .pipe(z.number().int().min(1, "הכמות צריכה להיות לפחות 1").max(99, "הכמות המקסימלית היא 99")),
});

export const invoiceSchema = z.object({
  customerId: z.string().regex(/^CUST-\d{4}$/, "נא לבחור לקוח מהרשימה"),
  docType: z.enum(DOC_TYPES, { error: "נא לבחור סוג מסמך" }),
  amount: z
    .string()
    .trim()
    .min(1, "נא למלא סכום לפני מע״מ")
    .regex(/^\d+([.,]\d{1,2})?$/, "נא למלא סכום במספרים, עד שתי ספרות אחרי הנקודה")
    .transform((v) => Number(v.replace(",", ".")))
    .pipe(z.number().gt(0, "הסכום צריך להיות גדול מאפס").max(1_000_000, "הסכום המקסימלי הוא ‏1,000,000 ₪")),
  orderId: z.string().regex(/^(ORD-\d{4})?$/, "מספר הזמנה לא תקין"),
});

export type AdminTable = "Customers" | "Leads" | "Orders" | "Invoices";

export const ADMIN_SCHEMAS = {
  Customers: customerSchema,
  Leads: adminLeadSchema,
  Orders: orderSchema,
  Invoices: invoiceSchema,
} as const;

/** Invoice VAT preview (WF1 does the real calculation): 18%, none on a receipt. */
export function vatPreview(amount: number, docType: string) {
  const vat = docType === "קבלה" ? 0 : Math.round(amount * VAT_RATE * 100) / 100;
  return { vat, total: Math.round((amount + vat) * 100) / 100 };
}

/** Parses the amount as the form would, or null. */
export function parseAmount(raw: string): number | null {
  const r = invoiceSchema.shape.amount.safeParse(raw);
  return r.success ? r.data : null;
}
