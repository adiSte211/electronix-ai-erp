"use client";

import { useState } from "react";
import { AlertOctagon, Banknote, CalendarClock, FileClock, Plus, Search } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Checkbox, Select, TextField, Textarea } from "@/components/ui/Field";
import { STATUS_TONES, StatusBadge, type StatusKind } from "@/components/ui/StatusBadge";
import { BentoGrid, BentoTile } from "@/components/ui/BentoTile";
import { StatCard } from "@/components/ui/StatCard";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { Dialog } from "@/components/ui/Dialog";
import { useToast } from "@/components/ui/Toast";
import { ChatPanel } from "@/components/ui/ChatPanel";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { formatDate, formatILS } from "@/lib/format";

/* Demo data only (never shipped to production: /design is 404 in production). */
type Lead = { id: string; name: string; email: string; product: string; status: string; created: string };
const LEADS: Lead[] = [
  { id: "LEAD-0006", name: "נועה כהן", email: "noa@example.com", product: "שעון חכם עם מד דופק", status: "חדש", created: "2026-11-29" },
  { id: "LEAD-0005", name: "איתי לוי", email: "itai@example.com", product: "מטען מהיר USB-C 65W", status: "נשלח מייל", created: "2026-11-27" },
  { id: "LEAD-0004", name: "מאיה אברהם", email: "maya@example.com", product: "אוזניות אלחוטיות עם סינון רעשים", status: "ענה", created: "2026-11-24" },
  { id: "LEAD-0003", name: "יוסי מזרחי", email: "yossi@example.com", product: "אחר", status: "לא רלוונטי", created: "2026-11-20" },
];
const LEAD_COLUMNS: Column<Lead>[] = [
  { key: "name", header: "שם", cell: (r) => r.name, primary: true },
  { key: "email", header: "אימייל", cell: (r) => r.email, ltr: true },
  { key: "product", header: "מוצר", cell: (r) => r.product },
  { key: "status", header: "סטטוס", cell: (r) => <StatusBadge kind="lead" status={r.status} /> },
  { key: "created", header: "נוצר", cell: (r) => <span className="tabular">{formatDate(r.created)}</span> },
];

const LEAD_BARS = [
  { status: "חדש", count: 3 },
  { status: "נשלח מייל", count: 5 },
  { status: "ענה", count: 2 },
  { status: "לא רלוונטי", count: 1 },
];

export function DashboardMock() {
  const max = Math.max(...LEAD_BARS.map((b) => b.count));
  return (
    <>
      <AdminPageHeader
        title="דשבורד"
        description={
          <>
            עודכן לפני <span className="tabular">2</span> דקות
          </>
        }
        action={
          <ButtonLink href="/admin/invoices/new" icon={<Plus aria-hidden="true" className="size-4" />}>
            חשבונית חדשה
          </ButtonLink>
        }
      />
      <BentoGrid>
        <StatCard tone="ink" label="הכנסות החודש" value={formatILS(12450)} detail="9 מסמכים שהופקו בנובמבר" icon={<Banknote />} />
        <StatCard label="חשבוניות פתוחות" value={<span className="tabular">4</span>} detail={`${formatILS(3210)} ממתינים לתשלום`} icon={<FileClock />} />
        <StatCard label="משימות להיום" value={<span className="tabular">3</span>} detail="1 באיחור" icon={<CalendarClock />} />
        <StatCard label="חשבוניות בשגיאה" value={<span className="tabular">1</span>} detail="דורשת בדיקה" icon={<AlertOctagon />} alert />

        <BentoTile title="לידים לפי סטטוס" eyebrow="30 הימים האחרונים" cols={2}>
          <ul className="space-y-3.5">
            {LEAD_BARS.map((b) => (
              <li key={b.status} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3">
                <StatusBadge kind="lead" status={b.status} />
                <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                  <span className="block h-full origin-right animate-rise rounded-full bg-primary" style={{ width: `${(b.count / max) * 100}%` }} />
                </span>
                <span className="tabular text-end font-bold">{b.count}</span>
              </li>
            ))}
          </ul>
        </BentoTile>

        <BentoTile title="העוזר החכם" eyebrow="סוכן המנהל" cols={2} rows={2}>
          <ChatPanel
            send={async (q) => {
              await new Promise((r) => setTimeout(r, 1200));
              if (q.includes("שגיאה")) throw new Error("לא התקבלה תשובה מהעוזר. נסו שוב בעוד רגע.");
              return `הכנסות החודש עומדות על ${formatILS(12450)}, מתוך 9 מסמכים שהופקו. (תשובת דמו)`;
            }}
          />
        </BentoTile>

        <BentoTile title="משימות להיום" cols={2} action={<a href="#" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">לכל המשימות</a>}>
          <ul className="divide-y divide-line">
            {[
              { t: "ליד ענה למייל: מאיה אברהם", p: "גבוהה", late: false },
              { t: "לבדוק חשבונית 1004 בשגיאה", p: "גבוהה", late: true },
              { t: "להזמין מלאי מצלמות אבטחה", p: "רגילה", late: false },
            ].map((x) => (
              <li key={x.t} className="flex items-center justify-between gap-3 py-3">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{x.t}</span>
                  {x.late ? <span className="text-sm font-semibold text-danger-fg">באיחור · יעד 28/11/2026</span> : <span className="text-sm text-fg-muted">יעד היום</span>}
                </span>
                <StatusBadge kind="priority" status={x.p} />
              </li>
            ))}
          </ul>
        </BentoTile>
      </BentoGrid>

      <div className="mt-12">
        <AdminPageHeader title="לידים" description="כל הפניות מהאתר ומהזנה ידנית." action={<ButtonLink href="/admin/leads/new" icon={<Plus aria-hidden="true" className="size-4" />}>ליד חדש</ButtonLink>} />
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="demo-search" className="sr-only">חיפוש לידים</label>
            <Search aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-[18px] text-fg-muted" />
            <input id="demo-search" type="search" placeholder="חיפוש לפי שם, מייל או מוצר" className="min-h-12 w-full rounded-md border border-control bg-surface ps-11 pe-3.5 text-base shadow-xs placeholder:text-fg-muted focus-visible:border-primary" />
          </div>
          <label htmlFor="demo-filter" className="sr-only">סינון לפי סטטוס</label>
          <select id="demo-filter" className="min-h-12 rounded-md border border-control bg-surface px-3.5 text-base shadow-xs sm:w-48">
            <option>כל הסטטוסים</option>
            {Object.keys(STATUS_TONES.lead).map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <DataTable caption="רשימת לידים" captionHidden columns={LEAD_COLUMNS} rows={LEADS} rowKey={(r) => r.id} />
      </div>
    </>
  );
}

export function ComponentGallery() {
  const { toast } = useToast();
  const [dialog, setDialog] = useState(false);
  const [loading, setLoading] = useState(false);

  return (
    <div className="space-y-14">
      <section aria-labelledby="g-buttons">
        <h2 id="g-buttons" className="mb-4 text-xl font-bold">כפתורים</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>ראשי</Button>
          <Button variant="secondary">משני</Button>
          <Button variant="ghost">שקוף</Button>
          <Button variant="danger">מחיקה</Button>
          <Button loading loadingLabel="שולח…">שליחה</Button>
          <Button disabled>לא זמין</Button>
          <Button size="sm" variant="secondary">קטן</Button>
          <Button size="lg">גדול</Button>
        </div>
      </section>

      <section aria-labelledby="g-fields">
        <h2 id="g-fields" className="mb-4 text-xl font-bold">שדות</h2>
        <div className="grid max-w-3xl gap-5 sm:grid-cols-2">
          <TextField label="שם מלא" required hint="כפי שיופיע בחשבונית" defaultValue="" />
          <TextField label="טלפון" dir="ltr" className="[&_input]:text-right" defaultValue="050-1234567" valid />
          <TextField label="אימייל" dir="ltr" className="[&_input]:text-right" defaultValue="noa@" error="כתובת המייל לא תקינה, למשל name@example.com" />
          <TextField label="מזהה לקוח" disabled defaultValue="CUST-0001" />
          <Select label="סוג מסמך" options={["חשבונית מס", "קבלה", "חשבונית"]} defaultValue="חשבונית מס" />
          <Select label="מוצר" placeholder="בחירת מוצר…" options={["שעון חכם עם מד דופק"]} defaultValue="" error="נא לבחור מוצר מהרשימה" />
          <Textarea label="הערות" className="sm:col-span-2" hint="עד 500 תווים" />
          <Checkbox label="הליד אישר לקבל דיוור" />
          <Checkbox label="קראתי ואני מסכים/ה למדיניות הפרטיות" required error="כדי לשלוח את הפרטים יש לאשר את מדיניות הפרטיות" />
        </div>
      </section>

      <section aria-labelledby="g-badges">
        <h2 id="g-badges" className="mb-4 text-xl font-bold">תגיות סטטוס</h2>
        <div className="space-y-3">
          {(Object.keys(STATUS_TONES) as StatusKind[]).map((kind) => (
            <div key={kind} className="flex flex-wrap items-center gap-2">
              <span className="w-20 font-mono text-2xs text-fg-muted" dir="ltr">{kind}</span>
              {Object.keys(STATUS_TONES[kind]).map((s) => (
                <StatusBadge key={s} kind={kind} status={s} pulse={s === "בתור הפקה"} />
              ))}
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="g-states" className="grid gap-5 lg:grid-cols-3">
        <h2 id="g-states" className="text-xl font-bold lg:col-span-3">מצבים</h2>
        <BentoTile as="div" title="ריק"><EmptyState title="אין עדיין לידים" description="לידים מדף הנחיתה יופיעו כאן. אפשר גם להוסיף ליד ידנית." action={<Button variant="secondary" icon={<Plus aria-hidden="true" className="size-4" />}>ליד חדש</Button>} /></BentoTile>
        <BentoTile as="div" title="שגיאה"><ErrorState onRetry={() => { setLoading(true); setTimeout(() => setLoading(false), 1200); }} retrying={loading} /></BentoTile>
        <BentoTile as="div" title="טעינה"><TableSkeleton rows={3} /></BentoTile>
      </section>

      <section aria-labelledby="g-overlays">
        <h2 id="g-overlays" className="mb-4 text-xl font-bold">דיאלוג והודעות</h2>
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={() => setDialog(true)}>פתיחת דיאלוג אישור</Button>
          <Button variant="secondary" onClick={() => toast({ tone: "success", title: "החשבונית נשלחה להפקה", description: "הקישור למסמך יופיע בעוד כמה שניות." })}>הודעת הצלחה</Button>
          <Button variant="secondary" onClick={() => toast({ tone: "error", title: "השמירה נכשלה", description: "בדקו את החיבור ונסו שוב." })}>הודעת שגיאה</Button>
        </div>
        <Dialog
          open={dialog}
          onClose={() => setDialog(false)}
          title="להפיק חשבונית מס?"
          description="לאחר ההפקה יוקצה מספר רץ ולא ניתן יהיה לערוך את המסמך."
          footer={
            <>
              <Button variant="ghost" onClick={() => setDialog(false)}>ביטול</Button>
              <Button onClick={() => setDialog(false)}>הפקת המסמך</Button>
            </>
          }
        >
          <dl className="grid grid-cols-2 gap-y-2 rounded-md bg-surface-2 p-4 text-[0.9375rem]">
            <dt className="text-fg-muted">סכום לפני מע״מ</dt><dd className="tabular text-end">{formatILS(1000)}</dd>
            <dt className="text-fg-muted">מע״מ 18%</dt><dd className="tabular text-end">{formatILS(180)}</dd>
            <dt className="font-bold">סה״כ</dt><dd className="tabular text-end font-bold">{formatILS(1180)}</dd>
          </dl>
        </Dialog>
      </section>
    </div>
  );
}
