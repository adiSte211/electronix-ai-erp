import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { DataError } from "@/components/admin/DataError";
import { OrderForm } from "@/components/admin/forms";
import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { getCustomers, getProducts, safe } from "@/lib/server/n8n";
import { SkeletonGroup, Skeleton } from "@/components/ui/Skeleton";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "הזמנה חדשה" };

export default function Page() {
  return (
    <>
      <AdminPageHeader title="הזמנה חדשה" description="בחרו לקוח, מוצר וכמות. הסכום מחושב אוטומטית." />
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
  const [customers, products] = await Promise.all([safe(getCustomers), safe(getProducts)]);
  if (!customers || !products) return <DataError description="לא הצלחנו לטעון את רשימת הלקוחות והמוצרים. נסו שוב." />;
  if (customers.rows.length === 0) return <EmptyState title="אין עדיין לקוחות" description="כדי ליצור הזמנה צריך קודם להוסיף לקוח." action={<ButtonLink href="/admin/customers/new">לקוח חדש</ButtonLink>} />;
  return <OrderForm customers={customers.rows} products={products.rows} />;
}
