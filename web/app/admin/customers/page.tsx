import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { DataError } from "@/components/admin/DataError";
import { CustomersTable } from "@/components/admin/tables";
import { ButtonLink } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { getCustomers, safe } from "@/lib/server/n8n";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "לקוחות" };

export default function Page() {
  return (
    <>
      <AdminPageHeader
        title="לקוחות"
        description="כל הלקוחות במערכת, עם חיפוש וסינון לפי עיר."
        action={
          <ButtonLink href="/admin/customers/new" icon={<Plus aria-hidden="true" className="size-4" />}>
            לקוח חדש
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
  const data = await safe(getCustomers);
  if (!data) return <DataError />;
  return <CustomersTable rows={data.rows} />;
}
