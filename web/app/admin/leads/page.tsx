import type { Metadata } from "next";
import { Suspense } from "react";
import { Plus } from "lucide-react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { DataError } from "@/components/admin/DataError";
import { LeadsTable } from "@/components/admin/tables";
import { ButtonLink } from "@/components/ui/Button";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { getLeads, safe } from "@/lib/server/n8n";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "לידים" };

export default function Page() {
  return (
    <>
      <AdminPageHeader
        title="לידים"
        description="פניות מדף הנחיתה והזנות ידניות."
        action={
          <ButtonLink href="/admin/leads/new" icon={<Plus aria-hidden="true" className="size-4" />}>
            ליד חדש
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
  const data = await safe(getLeads);
  if (!data) return <DataError />;
  return <LeadsTable rows={data.rows} />;
}
