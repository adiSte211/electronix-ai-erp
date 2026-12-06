import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { DataError } from "@/components/admin/DataError";
import { InvoicesTable } from "@/components/admin/tables";
import { ButtonLink } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { getInvoices, safe } from "@/lib/server/n8n";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "חשבוניות" };

export default function Page() {
  return (
    <>
      <AdminPageHeader
        title="חשבוניות"
        description="מסמכי מס, עם קישור למסמך אחרי ההפקה."
        action={
          <ButtonLink href="/admin/invoices/new" icon={<Plus aria-hidden="true" className="size-4" />}>
            חשבונית חדשה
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
  const data = await safe(getInvoices);
  if (!data) return <DataError />;
  return <InvoicesTable rows={data.rows} />;
}
