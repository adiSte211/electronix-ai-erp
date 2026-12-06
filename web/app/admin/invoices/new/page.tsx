import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { DataError } from "@/components/admin/DataError";
import { InvoiceForm } from "@/components/admin/forms";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCustomers, getOrders, safe } from "@/lib/server/n8n";
import { SkeletonGroup, Skeleton } from "@/components/ui/Skeleton";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "חשבונית חדשה" };

export default function Page() {
  return (
    <>
      <AdminPageHeader title="חשבונית חדשה" description="המסמך יופק אוטומטית ויקבל מספר רץ. הקישור אליו יופיע ברשימת החשבוניות." />
      <Suspense
        fallback={
          <SkeletonGroup label="טוען את הטופס…" className="max-w-2xl space-y-5 rounded-xl border border-line bg-surface p-8">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </SkeletonGroup>
        }
      >
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireSession();
  const [customers, orders] = await Promise.all([safe(getCustomers), safe(getOrders)]);
  if (!customers) return <DataError description="לא הצלחנו לטעון את רשימת הלקוחות. נסו שוב." />;
  if (customers.rows.length === 0) return <EmptyState title="אין עדיין לקוחות" description="כדי להפיק מסמך צריך קודם להוסיף לקוח." action={<ButtonLink href="/admin/customers/new">לקוח חדש</ButtonLink>} />;
  return <InvoiceForm customers={customers.rows} orders={orders?.rows ?? []} />;
}
