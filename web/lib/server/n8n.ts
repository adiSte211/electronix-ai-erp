import "server-only";
import { cacheLife, cacheTag, revalidateTag } from "next/cache";
import { FALLBACK_LEAD_PRODUCTS, LEAD_OTHER_PRODUCT } from "@/lib/catalog";
import type { Customer, Invoice, Lead, Order, Product, Task } from "@/lib/types";

/**
 * The only module that talks to n8n (WF13). One webhook, one shared secret, JSON `{ action, table, payload }`.
 * Reads are cached ~30s per table (tag `n8n:<Table>`) and expired after every successful write.
 */

export type ListTable = "Customers" | "Leads" | "Orders" | "Invoices" | "Products" | "Tasks";
export type CreateTable = "Customers" | "Leads" | "Orders" | "Invoices" | "Tasks";

/** `validation` = n8n answered { ok:false, error } with a Hebrew message that is safe to show to the user. */
export class N8nError extends Error {
  constructor(
    message: string,
    readonly kind: "validation" | "timeout" | "unavailable" = "unavailable",
  ) {
    super(message);
  }
}

const READ_TIMEOUT = 15_000;
const CREATE_TIMEOUT = 30_000;
const CHAT_TIMEOUT = 45_000;

type Json = Record<string, unknown>;

async function call(body: Json, timeoutMs: number): Promise<unknown> {
  const url = process.env.N8N_WEBHOOK_URL;
  const secret = process.env.N8N_SHARED_SECRET;
  if (!url || !/^https?:\/\//.test(url) || !secret) {
    throw new N8nError("החיבור למערכת הנתונים עדיין לא הוגדר. פנו למנהל המערכת.");
  }

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Electronix-Key": secret },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (err) {
    if (err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError")) {
      throw new N8nError("מערכת הנתונים לא ענתה בזמן. נסו שוב בעוד רגע.", "timeout");
    }
    throw new N8nError("אין חיבור למערכת הנתונים כרגע. נסו שוב בעוד רגע.");
  }

  const text = await res.text();
  let data: unknown = null;
  if (text.trim()) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  const apiError = typeof (data as Json | null)?.error === "string" ? ((data as Json).error as string) : null;
  if (!res.ok) {
    if (res.status === 401 || res.status === 403) throw new N8nError("המערכת לא הצליחה להזדהות מול n8n. בדקו את הסוד המשותף.");
    if (apiError && res.status < 500) throw new N8nError(apiError, "validation");
    throw new N8nError("מערכת הנתונים החזירה שגיאה. נסו שוב בעוד רגע.");
  }
  if (data && !Array.isArray(data) && (data as Json).ok === false) {
    throw new N8nError(apiError ?? "הפעולה נכשלה. בדקו את הפרטים ונסו שוב.", "validation");
  }
  return data;
}

/* ------------------------------------------------------------------ normalisers */

const str = (v: unknown): string => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");
const num = (v: unknown): number => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : 0;
  return Number.isFinite(n) ? n : 0;
};
const bool = (v: unknown): boolean => v === true || v === "true" || v === 1;
/** Drive links only; never render a non-https URL (e.g. javascript:) as a link. */
const httpsUrl = (v: unknown): string => (typeof v === "string" && /^https:\/\//i.test(v.trim()) ? v.trim() : "");

/** Accepts a top-level array, {data}, {records}, {items}; flattens Airtable-style { id, fields }. */
function toRecords(data: unknown): Json[] {
  const list = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((data as Json).data ?? (data as Json).records ?? (data as Json).items ?? [])
      : [];
  if (!Array.isArray(list)) return [];
  return list
    .filter((r): r is Json => !!r && typeof r === "object")
    .map((r) => (r.fields && typeof r.fields === "object" ? { id: r.id, ...(r.fields as Json) } : r))
    .filter((r) => Object.keys(r).length > 0);
}

const MAPPERS = {
  Customers: (r: Json): Customer => ({
    id: str(r.id) || str(r.CustomerId),
    customerId: str(r.CustomerId),
    name: str(r.Name),
    email: str(r.Email),
    phone: str(r.Phone),
    company: str(r.Company),
    city: str(r.City),
    created: str(r.Created),
  }),
  Leads: (r: Json): Lead => ({
    id: str(r.id) || str(r.LeadId),
    leadId: str(r.LeadId),
    name: str(r.Name),
    email: str(r.Email),
    phone: str(r.Phone),
    company: str(r.Company),
    product: str(r.Product),
    source: str(r.Source),
    status: str(r.Status),
    marketingConsent: bool(r.MarketingConsent),
    created: str(r.Created),
  }),
  Orders: (r: Json): Order => ({
    id: str(r.id) || str(r.OrderId),
    orderId: str(r.OrderId),
    customerId: str(r.CustomerId),
    productId: str(r.ProductId),
    productName: str(r.ProductName),
    quantity: num(r.Quantity),
    amount: num(r.Amount),
    status: str(r.Status),
    created: str(r.Created),
  }),
  Invoices: (r: Json): Invoice => ({
    id: str(r.id) || str(r.InvoiceNumber),
    invoiceNumber: num(r.InvoiceNumber),
    customerId: str(r.CustomerId),
    customerName: str(r.CustomerName),
    orderId: str(r.OrderId),
    docType: str(r.DocType),
    amount: num(r.Amount),
    vatAmount: num(r.VatAmount),
    total: num(r.Total),
    status: str(r.Status),
    issueDate: str(r.IssueDate),
    pdfUrl: httpsUrl(r.PdfUrl),
    errorMessage: str(r.ErrorMessage),
    created: str(r.Created),
  }),
  Products: (r: Json): Product => ({
    id: str(r.id) || str(r.ProductId),
    productId: str(r.ProductId),
    name: str(r.Name),
    category: str(r.Category),
    price: num(r.Price),
    description: str(r.Description),
    inStock: bool(r.InStock),
  }),
  Tasks: (r: Json): Task => ({
    id: str(r.id) || str(r.Title),
    title: str(r.Title),
    status: str(r.Status),
    dueDate: str(r.DueDate),
    priority: str(r.Priority),
    relatedId: str(r.RelatedId),
    notes: str(r.Notes),
  }),
} satisfies Record<ListTable, (r: Json) => unknown>;

type Dto = {
  Customers: Customer;
  Leads: Lead;
  Orders: Order;
  Invoices: Invoice;
  Products: Product;
  Tasks: Task;
};

async function listRaw<T extends ListTable>(table: T): Promise<Dto[T][]> {
  const data = await call({ action: "list", table }, READ_TIMEOUT);
  const mapper = MAPPERS[table] as (r: Json) => Dto[T];
  return toRecords(data).map(mapper);
}

/* ------------------------------------------------------------------ cached reads */

export const tableTag = (table: ListTable) => `n8n:${table}`;

export type Listing<T> = { rows: T[]; fetchedAt: number };

async function listCached<T extends ListTable>(table: T): Promise<Listing<Dto[T]>> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 30, expire: 300 });
  cacheTag(tableTag(table));
  return { rows: await listRaw(table), fetchedAt: Date.now() };
}

const newestFirst = <T extends { created?: string }>(rows: T[]) => [...rows].sort((a, b) => (b.created ?? "").localeCompare(a.created ?? ""));

export async function getCustomers() {
  const l = await listCached("Customers");
  return { ...l, rows: newestFirst(l.rows) };
}
export async function getLeads() {
  const l = await listCached("Leads");
  return { ...l, rows: newestFirst(l.rows) };
}
export async function getOrders() {
  const l = await listCached("Orders");
  return { ...l, rows: newestFirst(l.rows) };
}
export async function getInvoices() {
  const l = await listCached("Invoices");
  return { ...l, rows: [...l.rows].sort((a, b) => (b.issueDate || b.created).localeCompare(a.issueDate || a.created) || b.invoiceNumber - a.invoiceNumber) };
}
export async function getProducts() {
  return listCached("Products");
}
export async function getTasks() {
  return listCached("Tasks");
}

/** Products for the public lead form: in stock only, cached 1h; falls back to the built-in list when n8n is down. */
export async function getLeadProductOptions(): Promise<string[]> {
  "use cache";
  cacheTag(tableTag("Products"));
  try {
    const names = (await listRaw("Products")).filter((p) => p.inStock && p.name).map((p) => p.name);
    if (names.length === 0) throw new N8nError("empty");
    cacheLife({ stale: 300, revalidate: 3600, expire: 86400 });
    return [...names, LEAD_OTHER_PRODUCT];
  } catch {
    cacheLife({ stale: 300, revalidate: 60, expire: 300 }); // retry soon instead of caching the fallback for an hour
    return FALLBACK_LEAD_PRODUCTS;
  }
}

/* ------------------------------------------------------------------ writes */

export type CreateResult = { duplicate: boolean };

/** Create a record. Expires the table cache on success. `payload` uses Airtable field names. */
export async function createRecord(table: CreateTable, payload: Json): Promise<CreateResult> {
  const data = await call({ action: "create", table, payload }, CREATE_TIMEOUT);
  const first = (Array.isArray(data) ? data[0] : data) as Json | null;
  const duplicate = first?.duplicate === true;
  if (!duplicate) invalidate(table);
  return { duplicate };
}

export function invalidate(...tables: ListTable[]) {
  for (const t of tables) revalidateTag(tableTag(t), { expire: 0 });
}

export async function chat(message: string): Promise<string> {
  const data = await call({ action: "chat", payload: { message } }, CHAT_TIMEOUT);
  const first = (Array.isArray(data) ? data[0] : data) as Json | null;
  const reply = first?.reply ?? first?.output;
  if (typeof reply !== "string" || !reply.trim()) throw new N8nError("העוזר לא החזיר תשובה. נסו לנסח את השאלה מחדש.");
  return reply.trim();
}

/** For pages: run a read and return null on failure (the page then shows an error state with retry). */
export async function safe<T>(read: () => Promise<T>): Promise<T | null> {
  try {
    return await read();
  } catch (err) {
    console.error("[n8n] read failed:", err instanceof Error ? err.message : "unknown");
    return null;
  }
}
