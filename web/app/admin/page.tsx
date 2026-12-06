import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertOctagon, Banknote, CalendarClock, FileClock, Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { AssistantChat } from "@/components/admin/AssistantChat";
import { DataError } from "@/components/admin/DataError";
import { LastUpdated } from "@/components/admin/LastUpdated";
import { RefreshButton } from "@/components/admin/RefreshButton";
import { ButtonLink } from "@/components/ui/Button";
import { BentoGrid, BentoTile } from "@/components/ui/BentoTile";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";
import { StatCard } from "@/components/ui/StatCard";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { buildDashboard } from "@/lib/dashboard";
import { dayKey } from "@/lib/dates";
import { formatDate, formatILS } from "@/lib/format";
import { getInvoices, getLeads, getTasks, safe } from "@/lib/server/n8n";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "דשבורד" };

const linkCls = "inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:text-primary-hover";

export default function DashboardPage() {
  return (
    <>
      <AdminPageHeader
        title="דשבורד"
        description="תמונת מצב של החודש הנוכחי"
        action={
          <div className="flex flex-wrap gap-3">
            <RefreshButton />
            <ButtonLink href="/admin/invoices/new" icon={<Plus aria-hidden="true" className="size-4" />}>
              חשבונית חדשה
            </ButtonLink>
          </div>
        }
      />
      <BentoGrid>
        <Suspense fallback={<DashboardSkeleton />}>
          <DashboardTiles />
        </Suspense>
        <BentoTile title="העוזר החכם" eyebrow="סוכן המנהל" cols={4}>
          <AssistantChat />
        </BentoTile>
      </BentoGrid>
    </>
  );
}

function DashboardSkeleton() {
  return (
    <>
      {["הכנסות החודש", "חשבוניות פתוחות", "משימות להיום", "חשבוניות בשגיאה"].map((l) => (
        <StatCard key={l} label={l} loading />
      ))}
      <BentoTile cols={2} title="לידים לפי סטטוס">
        <SkeletonGroup label="טוען לידים…" className="space-y-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-6 w-full" />
          ))}
        </SkeletonGroup>
      </BentoTile>
      <BentoTile cols={2} title="משימות להיום">
        <SkeletonGroup label="טוען משימות…" className="space-y-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </SkeletonGroup>
      </BentoTile>
    </>
  );
}

async function DashboardTiles() {
  await requireSession();
  const [inv, leads, tasks] = await Promise.all([safe(getInvoices), safe(getLeads), safe(getTasks)]);
  if (!inv || !leads || !tasks) {
    return (
      <BentoTile cols={4} title="הנתונים לא נטענו">
        <DataError description="לא הצלחנו לקרוא את הנתונים ממערכת הנתונים. בדקו את החיבור ונסו שוב." />
      </BentoTile>
    );
  }
  const d = buildDashboard(inv.rows, leads.rows, tasks.rows);
  const max = Math.max(1, ...d.leadsByStatus.map((b) => b.count));
  const taskList = [...d.tasksOverdue, ...d.tasksToday];
  const fetchedAt = Math.min(inv.fetchedAt, leads.fetchedAt, tasks.fetchedAt);

  return (
    <>
      <StatCard tone="ink" label="הכנסות החודש" value={formatILS(d.revenueMonth.sum)} detail={`${d.revenueMonth.count} מסמכים שהופקו החודש`} icon={<Banknote />} />
      <StatCard label="חשבוניות פתוחות" value={d.open.count} detail={`${formatILS(d.open.sum)} ממתינים לתשלום`} icon={<FileClock />} />
      <StatCard
        label="משימות להיום"
        value={d.tasksToday.length}
        detail={d.tasksOverdue.length ? `${d.tasksOverdue.length} באיחור` : "אין משימות באיחור"}
        icon={<CalendarClock />}
        alert={d.tasksOverdue.length > 0}
      />
      <StatCard
        label="חשבוניות בשגיאה"
        value={d.errorInvoices.length}
        detail={d.errorInvoices.length ? <Link href="/admin/invoices?status=שגיאה" className="font-semibold text-danger-fg underline underline-offset-4">לצפייה בחשבוניות</Link> : "הכול תקין"}
        icon={<AlertOctagon />}
        alert={d.errorInvoices.length > 0}
      />

      <BentoTile title="לידים לפי סטטוס" eyebrow="כל הלידים" cols={2} action={<Link href="/admin/leads" className={linkCls}>לכל הלידים</Link>}>
        <ul className="space-y-3.5">
          {d.leadsByStatus.map((b) => (
            <li key={b.status} className="grid grid-cols-[6.5rem_1fr_2rem] items-center gap-3">
              <StatusBadge kind="lead" status={b.status} />
              <span aria-hidden="true" className="h-2.5 overflow-hidden rounded-full bg-surface-2">
                <span className="block h-full rounded-full bg-primary" style={{ width: `${(b.count / max) * 100}%` }} />
              </span>
              <span className="tabular text-end font-bold">{b.count}</span>
            </li>
          ))}
        </ul>
      </BentoTile>

      <BentoTile title="משימות להיום ובאיחור" cols={2} action={<Link href="/admin/tasks" className={linkCls}>לכל המשימות</Link>}>
        {taskList.length === 0 ? (
          <EmptyState title="אין משימות להיום" description="כשתיווצר משימה עם יעד להיום היא תופיע כאן." className="py-6" />
        ) : (
          <ul className="divide-y divide-line">
            {taskList.map((t) => {
              const late = d.tasksOverdue.includes(t);
              return (
                <li key={t.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{t.title}</span>
                    {late ? <span className="text-sm font-semibold text-danger-fg">באיחור · יעד {formatDate(dayKey(t.dueDate))}</span> : <span className="text-sm text-fg-muted">יעד היום</span>}
                  </span>
                  {t.priority ? <StatusBadge kind="priority" status={t.priority} /> : null}
                </li>
              );
            })}
          </ul>
        )}
      </BentoTile>
      <p className="text-sm text-fg-muted md:col-span-2 lg:col-span-4">
        <LastUpdated at={fetchedAt} />
      </p>
    </>
  );
}
