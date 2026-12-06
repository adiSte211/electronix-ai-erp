import { z } from "zod";
import { ADMIN_SCHEMAS, type AdminTable } from "@/lib/schemas/admin";
import { isSameOrigin, json, rateLimit, readJson, tooLarge, tooMany } from "@/lib/server/guard";
import { createRecord, getCustomers, getOrders, getProducts, invalidate, N8nError } from "@/lib/server/n8n";
import { hasSession } from "@/lib/server/session";

const fail = (error: string, status = 400, fieldErrors?: Record<string, string[]>) => json({ ok: false, error, fieldErrors }, status);

/** Drops empty optional strings so n8n never writes blank fields. */
const clean = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v !== undefined));

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail("הבקשה נדחתה", 403);
  if (!(await hasSession())) return fail("נדרשת כניסה למערכת", 401);
  const limit = rateLimit("admin-create", 60, 60_000);
  if (!limit.ok) return tooMany(limit.retryAfter);

  const body = await readJson(request);
  if (body === "too-large") return tooLarge();
  const table = body?.table;
  if (typeof table !== "string" || !Object.hasOwn(ADMIN_SCHEMAS, table)) return fail("הבקשה לא תקינה");
  const t = table as AdminTable;

  const parsed = ADMIN_SCHEMAS[t].safeParse(body?.payload);
  if (!parsed.success) return fail("חלק מהפרטים חסרים או לא תקינים", 400, z.flattenError(parsed.error as z.ZodError).fieldErrors as Record<string, string[]>);

  try {
    const d = parsed.data as Record<string, unknown>;
    let payload: Record<string, unknown>;

    if (t === "Customers") {
      payload = clean({ Name: d.name, Email: d.email, Phone: d.phone, Company: d.company, City: d.city });
    } else if (t === "Leads") {
      payload = clean({
        Name: d.name,
        Email: d.email,
        Phone: d.phone,
        Company: d.company,
        Product: d.product,
        Notes: d.notes,
        Source: "הוזן ידנית",
        Status: "חדש",
        MarketingConsent: d.marketingConsent === true,
      });
    } else if (t === "Orders") {
      // Forbidden-from-client fields: name, price and amount come from the server's Products list.
      const [customers, products] = await Promise.all([getCustomers(), getProducts()]);
      const customer = customers.rows.find((c) => c.customerId === d.customerId);
      const product = products.rows.find((p) => p.productId === d.productId && p.inStock);
      if (!customer) return fail("הלקוח שנבחר לא נמצא", 400, { customerId: ["הלקוח שנבחר לא נמצא"] });
      if (!product) return fail("המוצר שנבחר לא נמצא או אזל מהמלאי", 400, { productId: ["המוצר שנבחר לא נמצא או אזל מהמלאי"] });
      const quantity = d.quantity as number;
      payload = {
        CustomerId: customer.customerId,
        ProductId: product.productId,
        ProductName: product.name,
        Quantity: quantity,
        Amount: Math.round(product.price * quantity * 100) / 100,
        Status: "חדשה",
      };
    } else {
      const customers = await getCustomers();
      const customer = customers.rows.find((c) => c.customerId === d.customerId);
      if (!customer) return fail("הלקוח שנבחר לא נמצא", 400, { customerId: ["הלקוח שנבחר לא נמצא"] });
      if (d.orderId) {
        const order = (await getOrders()).rows.find((o) => o.orderId === d.orderId);
        if (!order || order.customerId !== customer.customerId) {
          return fail("ההזמנה לא נמצאה או שאינה שייכת ללקוח שנבחר", 400, { orderId: ["ההזמנה לא נמצאה או שאינה שייכת ללקוח שנבחר"] });
        }
      }
      // WF1 validates, adds VAT, numbers the document and sets the status.
      payload = clean({ CustomerId: customer.customerId, CustomerName: customer.name, OrderId: d.orderId, DocType: d.docType, Amount: d.amount });
    }

    const result = await createRecord(t, payload);
    if (result.duplicate) return fail("ליד עם אותו מייל או טלפון כבר קיים במערכת", 409);
    return json({ ok: true });
  } catch (err) {
    if (err instanceof N8nError && err.kind === "validation") return fail(err.message, 422);
    if (err instanceof N8nError && err.kind === "timeout") {
      // n8n may have finished after we stopped waiting (a numbered document can already exist): never invite a blind retry.
      invalidate(t);
      return fail("ייתכן שהרשומה נוצרה. בדקו ברשימה לפני ניסיון חוזר.", 504);
    }
    console.error("[create]", t, "failed:", err instanceof Error ? err.message : "unknown");
    return fail(err instanceof N8nError ? err.message : "השמירה נכשלה. נסו שוב בעוד רגע.", 502);
  }
}
