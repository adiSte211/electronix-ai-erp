import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { DataError } from "@/components/admin/DataError";
import { TasksTable } from "@/components/admin/tables";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { getTasks, safe } from "@/lib/server/n8n";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "משימות" };

export default function Page() {
  return (
    <>
      <AdminPageHeader title="משימות" description="משימות פתוחות וסגורות (לקריאה בלבד)." />
      <Suspense fallback={<TableSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireSession();
  const data = await safe(getTasks);
  if (!data) return <DataError />;
  return <TasksTable rows={data.rows} />;
}
