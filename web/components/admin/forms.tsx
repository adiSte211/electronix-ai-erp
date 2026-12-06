"use client";

import { adminLeadSchema, customerSchema, DOC_TYPES, invoiceSchema, orderSchema, parseAmount, vatPreview, VAT_RATE } from "@/lib/schemas/admin";
import { formatILS } from "@/lib/format";
import type { Customer, Order, Product } from "@/lib/types";
import { EntityForm, type Values } from "./EntityForm";

const customerOptions = (customers: Customer[]) => customers.map((c) => ({ value: c.customerId, label: `${c.name} (${c.customerId})` }));

export function CustomerForm() {
  return (
    <EntityForm
      table="Customers"
      schema={customerSchema}
      initial={{ name: "", email: "", phone: "", company: "", city: "" }}
      backHref="/admin/customers"
      successTitle="הלקוח נוסף"
      submitLabel="הוספת לקוח"
      loadingLabel="שומר…"
      fields={() => [
        { name: "name", label: "שם מלא", kind: "text", required: true, autoComplete: "off", wide: true },
        { name: "email", label: "אימייל", kind: "email" },
        { name: "phone", label: "טלפון נייד", kind: "tel", placeholder: "050-1234567" },
        { name: "company", label: "חברה", kind: "text" },
        { name: "city", label: "עיר", kind: "text" },
      ]}
    />
  );
}

export function LeadAdminForm({ products }: { products: Product[] }) {
  return (
    <EntityForm
      table="Leads"
      schema={adminLeadSchema}
      initial={{ name: "", email: "", phone: "", company: "", product: "", notes: "", marketingConsent: false }}
      backHref="/admin/leads"
      successTitle="הליד נוסף"
      submitLabel="הוספת ליד"
      loadingLabel="שומר…"
      fields={() => [
        { name: "name", label: "שם מלא", kind: "text", required: true, wide: true },
        { name: "email", label: "אימייל", kind: "email", required: true },
        { name: "phone", label: "טלפון נייד", kind: "tel", placeholder: "050-1234567" },
        { name: "company", label: "חברה", kind: "text" },
        {
          name: "product",
          label: "מוצר מבוקש",
          kind: "select",
          placeholder: "ללא מוצר מסוים",
          options: [...products.filter((p) => p.inStock).map((p) => ({ value: p.name, label: p.name })), { value: "אחר", label: "אחר" }],
        },
        { name: "notes", label: "הערות", kind: "textarea", wide: true, maxLength: 500 },
        { name: "marketingConsent", label: "הליד אישר לקבל דיוור במייל", kind: "checkbox", hint: "מסמנים רק אם הליד אישר במפורש. בלי סימון לא יישלחו אליו מיילים שיווקיים." },
      ]}
    />
  );
}

export function OrderForm({ customers, products }: { customers: Customer[]; products: Product[] }) {
  const stocked = products.filter((p) => p.inStock);
  return (
    <EntityForm
      table="Orders"
      schema={orderSchema}
      initial={{ customerId: "", productId: "", quantity: "1" }}
      backHref="/admin/orders"
      successTitle="ההזמנה נוצרה"
      submitLabel="יצירת הזמנה"
      loadingLabel="שומר…"
      fields={() => [
        { name: "customerId", label: "לקוח", kind: "select", required: true, placeholder: "בחירת לקוח…", options: customerOptions(customers), wide: true },
        {
          name: "productId",
          label: "מוצר",
          kind: "select",
          required: true,
          placeholder: "בחירת מוצר…",
          options: stocked.map((p) => ({ value: p.productId, label: `${p.name} · ${formatILS(p.price)}` })),
          wide: true,
        },
        { name: "quantity", label: "כמות", kind: "number", required: true, hint: "מספר שלם בין 1 ל-99", maxLength: 2 },
      ]}
      preview={(v: Values) => {
        const p = stocked.find((x) => x.productId === v.productId);
        const q = Number(v.quantity);
        if (!p || !Number.isInteger(q) || q < 1 || q > 99) return null;
        return (
          <p className="rounded-md bg-primary-soft px-4 py-3 text-primary-soft-fg" aria-live="polite">
            סכום ההזמנה: <strong className="tabular">{formatILS(p.price * q)}</strong> כולל מע״מ. הסכום מחושב במערכת לפי מחיר המוצר.
          </p>
        );
      }}
    />
  );
}

export function InvoiceForm({ customers, orders }: { customers: Customer[]; orders: Order[] }) {
  return (
    <EntityForm
      table="Invoices"
      schema={invoiceSchema}
      initial={{ customerId: "", docType: "חשבונית מס", amount: "", orderId: "" }}
      backHref="/admin/invoices"
      successTitle="המסמך נשלח להפקה"
      submitLabel="המשך לאישור"
      loadingLabel="מפיק…"
      fields={(v) => {
        const mine = orders.filter((o) => o.customerId === v.customerId);
        return [
          { name: "customerId", label: "לקוח", kind: "select", required: true, placeholder: "בחירת לקוח…", options: customerOptions(customers), wide: true },
          { name: "docType", label: "סוג מסמך", kind: "select", required: true, options: DOC_TYPES.map((d) => ({ value: d, label: d })) },
          {
            name: "amount",
            label: v.docType === "קבלה" ? "סכום שהתקבל (₪)" : "סכום לפני מע״מ (₪)",
            kind: "number",
            required: true,
            placeholder: "1000",
            hint: v.docType === "קבלה" ? "בקבלה לא מתווסף מע״מ." : `מע״מ ${VAT_RATE * 100}% יתווסף אוטומטית.`,
          },
          {
            name: "orderId",
            label: "הזמנה קשורה (לא חובה)",
            kind: "select",
            placeholder: v.customerId ? (mine.length ? "ללא הזמנה" : "אין הזמנות ללקוח הזה") : "נא לבחור לקוח קודם",
            options: mine.map((o) => ({ value: o.orderId, label: `${o.orderId} · ${o.productName}` })),
            wide: true,
          },
        ];
      }}
      preview={(v) => {
        const amount = parseAmount(String(v.amount));
        if (amount === null) return null;
        const { vat, total } = vatPreview(amount, String(v.docType));
        return (
          <dl className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1.5 rounded-md bg-primary-soft px-4 py-3 text-primary-soft-fg" aria-live="polite">
            <dt>סכום לפני מע״מ</dt>
            <dd className="tabular text-end">{formatILS(amount)}</dd>
            <dt>מע״מ {v.docType === "קבלה" ? "(אין בקבלה)" : `${VAT_RATE * 100}%`}</dt>
            <dd className="tabular text-end">{formatILS(vat)}</dd>
            <dt className="font-bold">סה״כ</dt>
            <dd className="tabular text-end font-bold">{formatILS(total)}</dd>
          </dl>
        );
      }}
      confirm={{
        title: "להפיק את המסמך?",
        description: "לאחר ההפקה יוקצה מספר רץ ולא ניתן יהיה לערוך את המסמך.",
        confirmLabel: "הפקת מסמך",
        body: (v) => {
          const c = customers.find((x) => x.customerId === v.customerId);
          const amount = parseAmount(String(v.amount)) ?? 0;
          const { vat, total } = vatPreview(amount, String(v.docType));
          return (
            <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-2">
              <dt className="text-fg-muted">לקוח</dt>
              <dd className="font-semibold">{c ? `${c.name} (${c.customerId})` : String(v.customerId)}</dd>
              <dt className="text-fg-muted">סוג מסמך</dt>
              <dd className="font-semibold">{String(v.docType)}</dd>
              <dt className="text-fg-muted">לפני מע״מ</dt>
              <dd className="tabular">{formatILS(amount)}</dd>
              <dt className="text-fg-muted">מע״מ</dt>
              <dd className="tabular">{formatILS(vat)}</dd>
              <dt className="text-fg-muted">סה״כ</dt>
              <dd className="tabular font-bold">{formatILS(total)}</dd>
            </dl>
          );
        },
      }}
    />
  );
}
