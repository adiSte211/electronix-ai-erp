import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { DataError } from "@/components/admin/DataError";
import { OrdersTable } from "@/components/admin/tables";
import { ButtonLink } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { getCustomers, getOrders, safe } from "@/lib/server/n8n";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "הזמנות" };

export default function Page() {
  return (
    <>
      <AdminPageHeader
        title="הזמנות"
        description="הזמנות לקוחות. הסכום מחושב במערכת לפי מחיר המוצר."
        action={
          <ButtonLink href="/admin/orders/new" icon={<Plus aria-hidden="true" className="size-4" />}>
            הזמנה חדשה
          </ButtonLink>
        }
      />
      <Suspense fallback={<TableSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireSession();
  const [orders, customers] = await Promise.all([safe(getOrders), safe(getCustomers)]);
  if (!orders) return <DataError />;
  const names = Object.fromEntries((customers?.rows ?? []).map((c) => [c.customerId, c.name]));
  return <OrdersTable rows={orders.rows} customerNames={names} />;
}
