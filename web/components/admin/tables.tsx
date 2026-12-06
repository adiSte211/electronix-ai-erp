"use client";

import { useRouter } from "next/navigation";
import { ExternalLink, LoaderCircle, Plus } from "lucide-react";
import { useEffect } from "react";
import { ButtonLink } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { StatusBadge, STATUS_TONES } from "@/components/ui/StatusBadge";
import { formatDate, formatILS } from "@/lib/format";
import type { Customer, Invoice, Lead, Order, Product, Task } from "@/lib/types";
import { dayKey, todayIL } from "@/lib/dates";
import { TableScreen } from "./TableScreen";

const date = (v: string) => (v ? <span className="tabular">{formatDate(v)}</span> : "—");
const dash = (v: string) => v || "—";
const uniq = (values: string[]) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "he"));
const addBtn = (href: string, label: string) => (
  <ButtonLink href={href} icon={<Plus aria-hidden="true" className="size-4" />}>
    {label}
  </ButtonLink>
);

/* ------------------------------------------------------------ Customers */
const CUSTOMER_COLS: Column<Customer>[] = [
  { key: "name", header: "שם", cell: (r) => r.name, primary: true },
  { key: "id", header: "מזהה", cell: (r) => dash(r.customerId), ltr: true },
  { key: "email", header: "אימייל", cell: (r) => dash(r.email), ltr: true },
  { key: "phone", header: "טלפון", cell: (r) => dash(r.phone), ltr: true },
  { key: "company", header: "חברה", cell: (r) => dash(r.company) },
  { key: "city", header: "עיר", cell: (r) => dash(r.city) },
  { key: "created", header: "נוצר", cell: (r) => date(r.created) },
];

export function CustomersTable({ rows }: { rows: Customer[] }) {
  return (
    <TableScreen
      caption="רשימת לקוחות"
      searchLabel="חיפוש לקוח לפי שם, מייל, טלפון או חברה"
      columns={CUSTOMER_COLS}
      rows={rows}
      rowKey={(r) => r.id}
      searchText={(r) => `${r.name} ${r.email} ${r.phone} ${r.company} ${r.customerId}`}
      sortDate={(r) => r.created}
      filters={[{ param: "city", label: "סינון לפי עיר", allLabel: "כל הערים", options: uniq(rows.map((r) => r.city)), get: (r) => r.city }]}
      emptyTitle="אין עדיין לקוחות"
      emptyDescription="הוסיפו את הלקוח הראשון כדי להפיק עליו הזמנות וחשבוניות."
      emptyAction={addBtn("/admin/customers/new", "לקוח חדש")}
    />
  );
}

/* ------------------------------------------------------------ Leads */
const LEAD_COLS: Column<Lead>[] = [
  { key: "name", header: "שם", cell: (r) => r.name, primary: true },
  { key: "email", header: "אימייל", cell: (r) => dash(r.email), ltr: true },
  { key: "phone", header: "טלפון", cell: (r) => dash(r.phone), ltr: true },
  { key: "product", header: "מוצר", cell: (r) => dash(r.product) },
  { key: "source", header: "מקור", cell: (r) => dash(r.source) },
  { key: "status", header: "סטטוס", cell: (r) => (r.status ? <StatusBadge kind="lead" status={r.status} /> : "—") },
  { key: "created", header: "נוצר", cell: (r) => date(r.created) },
];

export function LeadsTable({ rows }: { rows: Lead[] }) {
  return (
    <TableScreen
      caption="רשימת לידים"
      searchLabel="חיפוש ליד לפי שם, מייל, טלפון או מוצר"
      columns={LEAD_COLS}
      rows={rows}
      rowKey={(r) => r.id}
      searchText={(r) => `${r.name} ${r.email} ${r.phone} ${r.product} ${r.leadId}`}
      sortDate={(r) => r.created}
      filters={[
        { param: "status", label: "סינון לפי סטטוס", allLabel: "כל הסטטוסים", options: Object.keys(STATUS_TONES.lead), get: (r) => r.status },
        { param: "source", label: "סינון לפי מקור", allLabel: "כל המקורות", options: uniq(rows.map((r) => r.source)), get: (r) => r.source },
      ]}
      emptyTitle="אין עדיין לידים"
      emptyDescription="פניות מדף הנחיתה יופיעו כאן. אפשר גם להוסיף ליד ידנית."
      emptyAction={addBtn("/admin/leads/new", "ליד חדש")}
    />
  );
}

/* ------------------------------------------------------------ Orders */
const ORDER_COLS: Column<Order>[] = [
  { key: "id", header: "הזמנה", cell: (r) => dash(r.orderId), ltr: true, primary: true },
  { key: "customer", header: "לקוח", cell: (r) => dash(r.customerId), ltr: true },
  { key: "product", header: "מוצר", cell: (r) => dash(r.productName) },
  { key: "qty", header: "כמות", cell: (r) => r.quantity, numeric: true },
  { key: "amount", header: "סכום (כולל מע״מ)", cell: (r) => formatILS(r.amount), numeric: true },
  { key: "status", header: "סטטוס", cell: (r) => (r.status ? <StatusBadge kind="order" status={r.status} /> : "—") },
  { key: "created", header: "נוצרה", cell: (r) => date(r.created) },
];

export function OrdersTable({ rows, customerNames }: { rows: Order[]; customerNames: Record<string, string> }) {
  const cols = ORDER_COLS.map((c) =>
    c.key === "customer" ? { ...c, ltr: false, cell: (r: Order) => (customerNames[r.customerId] ? `${customerNames[r.customerId]} (${r.customerId})` : dash(r.customerId)) } : c,
  );
  return (
    <TableScreen
      caption="רשימת הזמנות"
      searchLabel="חיפוש הזמנה לפי מספר, לקוח או מוצר"
      columns={cols}
      rows={rows}
      rowKey={(r) => r.id}
      searchText={(r) => `${r.orderId} ${r.customerId} ${customerNames[r.customerId] ?? ""} ${r.productName}`}
      sortDate={(r) => r.created}
      filters={[{ param: "status", label: "סינון לפי סטטוס", allLabel: "כל הסטטוסים", options: Object.keys(STATUS_TONES.order), get: (r) => r.status }]}
      emptyTitle="אין עדיין הזמנות"
      emptyDescription="צרו הזמנה ראשונה ללקוח קיים."
      emptyAction={addBtn("/admin/orders/new", "הזמנה חדשה")}
    />
  );
}

/* ------------------------------------------------------------ Invoices */
function DocCell({ r }: { r: Invoice }) {
  if (r.pdfUrl) {
    return (
      <a
        href={r.pdfUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
        aria-label={`פתיחת המסמך: ${r.docType} ${r.invoiceNumber || ""}, נפתח בלשונית חדשה`}
      >
        פתיחת המסמך
        <ExternalLink aria-hidden="true" className="size-4" />
      </a>
    );
  }
  if (r.status === "בתור הפקה") {
    return (
      <span className="inline-flex items-center gap-1.5 text-fg-muted">
        <LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />
        בהפקה…
      </span>
    );
  }
  if (r.status === "שגיאה") return <span className="font-medium text-danger-fg">{r.errorMessage || "ההפקה נכשלה. פנו למנהל המערכת."}</span>;
  return <span className="text-fg-muted">—</span>;
}

const INVOICE_COLS: Column<Invoice>[] = [
  { key: "num", header: "מספר", cell: (r) => (r.invoiceNumber ? r.invoiceNumber : "—"), ltr: true, primary: true },
  { key: "type", header: "סוג", cell: (r) => dash(r.docType) },
  { key: "customer", header: "לקוח", cell: (r) => dash(r.customerName || r.customerId) },
  { key: "date", header: "תאריך", cell: (r) => date(r.issueDate) },
  { key: "amount", header: "לפני מע״מ", cell: (r) => formatILS(r.amount), numeric: true, hideOnMobile: true },
  { key: "total", header: "סה״כ", cell: (r) => formatILS(r.total), numeric: true },
  { key: "status", header: "סטטוס", cell: (r) => (r.status ? <StatusBadge kind="invoice" status={r.status} pulse={r.status === "בתור הפקה"} /> : "—") },
  { key: "doc", header: "מסמך", cell: (r) => <DocCell r={r} /> },
];

/** While a document is being produced, re-read Invoices with a growing delay (10s, 15s, 20s, ...), 6 tries at most. */
function usePendingPoll(active: boolean) {
  const router = useRouter();
  useEffect(() => {
    if (!active) return;
    let n = 0;
    let timer: number;
    const next = () => {
      if (n >= 6) return;
      timer = window.setTimeout(async () => {
        n++;
        await fetch("/api/admin/refresh", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tables: ["Invoices"] }) }).catch(() => null);
        router.refresh();
        next();
      }, 10_000 + n * 5_000);
    };
    next();
    return () => window.clearTimeout(timer);
  }, [active, router]);
}

export function InvoicesTable({ rows }: { rows: Invoice[] }) {
  usePendingPoll(rows.some((r) => r.status === "בתור הפקה"));
  return (
    <TableScreen
      caption="רשימת חשבוניות"
      searchLabel="חיפוש לפי מספר, לקוח או סוג מסמך"
      columns={INVOICE_COLS}
      rows={rows}
      rowKey={(r) => r.id}
      searchText={(r) => `${r.invoiceNumber} ${r.customerName} ${r.customerId} ${r.docType}`}
      sortDate={(r) => dayKey(r.issueDate) || r.created}
      filters={[
        { param: "status", label: "סינון לפי סטטוס", allLabel: "כל הסטטוסים", options: Object.keys(STATUS_TONES.invoice), get: (r) => r.status },
        { param: "type", label: "סינון לפי סוג מסמך", allLabel: "כל הסוגים", options: ["חשבונית מס", "קבלה", "חשבונית"], get: (r) => r.docType },
      ]}
      emptyTitle="אין עדיין חשבוניות"
      emptyDescription="הפיקו את המסמך הראשון. הקישור אליו יופיע כאן אחרי ההפקה."
      emptyAction={addBtn("/admin/invoices/new", "חשבונית חדשה")}
    />
  );
}

/* ------------------------------------------------------------ Products */
const PRODUCT_COLS: Column<Product>[] = [
  { key: "name", header: "מוצר", cell: (r) => r.name, primary: true },
  { key: "id", header: "מזהה", cell: (r) => dash(r.productId), ltr: true },
  { key: "category", header: "קטגוריה", cell: (r) => dash(r.category) },
  { key: "price", header: "מחיר (כולל מע״מ)", cell: (r) => formatILS(r.price), numeric: true },
  { key: "stock", header: "מלאי", cell: (r) => <StatusBadge kind="stock" status={r.inStock ? "במלאי" : "אזל מהמלאי"} /> },
];

export function ProductsTable({ rows }: { rows: Product[] }) {
  return (
    <TableScreen
      caption="רשימת מוצרים"
      searchLabel="חיפוש מוצר לפי שם או מזהה"
      columns={PRODUCT_COLS}
      rows={rows}
      rowKey={(r) => r.id}
      searchText={(r) => `${r.name} ${r.productId} ${r.category}`}
      filters={[
        { param: "category", label: "סינון לפי קטגוריה", allLabel: "כל הקטגוריות", options: uniq(rows.map((r) => r.category)), get: (r) => r.category },
        { param: "stock", label: "סינון לפי מלאי", allLabel: "כל המלאי", options: ["במלאי", "אזל מהמלאי"], get: (r) => (r.inStock ? "במלאי" : "אזל מהמלאי") },
      ]}
      emptyTitle="אין מוצרים להצגה"
      emptyDescription="המוצרים מנוהלים ב-Airtable ויופיעו כאן אוטומטית."
    />
  );
}

/* ------------------------------------------------------------ Tasks */
export function TasksTable({ rows }: { rows: Task[] }) {
  const today = todayIL();
  const timing = (r: Task) => {
    if (!r.dueDate || r.status === "הושלמה") return "";
    const d = dayKey(r.dueDate);
    return d < today ? "overdue" : d === today ? "today" : "";
  };
  const cols: Column<Task>[] = [
    { key: "title", header: "משימה", cell: (r) => r.title, primary: true },
    { key: "status", header: "סטטוס", cell: (r) => (r.status ? <StatusBadge kind="task" status={r.status} /> : "—") },
    { key: "priority", header: "עדיפות", cell: (r) => (r.priority ? <StatusBadge kind="priority" status={r.priority} /> : "—") },
    {
      key: "due",
      header: "יעד",
      cell: (r) => (
        <span>
          {date(r.dueDate)}
          {timing(r) === "overdue" ? <strong className="ms-2 text-danger-fg">באיחור</strong> : null}
          {timing(r) === "today" ? <strong className="ms-2 text-warning-fg">היום</strong> : null}
        </span>
      ),
    },
    { key: "related", header: "קשור ל", cell: (r) => dash(r.relatedId), ltr: true },
  ];
  return (
    <TableScreen
      caption="רשימת משימות"
      searchLabel="חיפוש משימה לפי כותרת או מזהה קשור"
      columns={cols}
      rows={rows}
      rowKey={(r) => r.id}
      searchText={(r) => `${r.title} ${r.relatedId} ${r.notes}`}
      filters={[
        { param: "status", label: "סינון לפי סטטוס", allLabel: "כל הסטטוסים", options: Object.keys(STATUS_TONES.task), get: (r) => r.status },
        { param: "priority", label: "סינון לפי עדיפות", allLabel: "כל העדיפויות", options: Object.keys(STATUS_TONES.priority), get: (r) => r.priority },
      ]}
      emptyTitle="אין עדיין משימות"
      emptyDescription="משימות נוצרות אוטומטית, למשל כשליד עונה למייל."
    />
  );
}
