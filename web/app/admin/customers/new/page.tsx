import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { CustomerForm } from "@/components/admin/forms";
import { SkeletonGroup, Skeleton } from "@/components/ui/Skeleton";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "לקוח חדש" };

export default function Page() {
  return (
    <>
      <AdminPageHeader title="לקוח חדש" description="פרטי הלקוח. רק השם חובה." />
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
  return <CustomerForm />;
}
