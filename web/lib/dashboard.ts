import { dayKey, todayIL } from "@/lib/dates";
import type { Invoice, Lead, Task } from "@/lib/types";

export const LEAD_STATUSES = ["חדש", "נשלח מייל", "ענה", "לא רלוונטי"] as const;

/** Dashboard figures, computed from the three cached lists (month/today in Asia/Jerusalem). */
export function buildDashboard(invoices: Invoice[], leads: Lead[], tasks: Task[], now: Date = new Date()) {
  const today = todayIL(now);
  const month = today.slice(0, 7);
  const issued = invoices.filter((i) => (i.status === "הופק" || i.status === "שולם") && i.docType !== "קבלה");
  const monthly = issued.filter((i) => dayKey(i.issueDate).slice(0, 7) === month);
  const open = invoices.filter((i) => i.status === "הופק" && i.docType !== "קבלה");
  const openTasks = tasks.filter((t) => t.status !== "הושלמה" && t.dueDate);
  const key = (t: Task) => dayKey(t.dueDate);

  return {
    revenueMonth: { sum: monthly.reduce((s, i) => s + i.total, 0), count: monthly.length },
    open: { sum: open.reduce((s, i) => s + i.total, 0), count: open.length },
    leadsByStatus: LEAD_STATUSES.map((status) => ({ status, count: leads.filter((l) => l.status === status).length })),
    tasksToday: openTasks.filter((t) => key(t) === today),
    tasksOverdue: openTasks.filter((t) => key(t) < today),
    errorInvoices: invoices.filter((i) => i.status === "שגיאה"),
  };
}
