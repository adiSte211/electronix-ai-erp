import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { LeadAdminForm } from "@/components/admin/forms";
import { getProducts, safe } from "@/lib/server/n8n";
import { SkeletonGroup, Skeleton } from "@/components/ui/Skeleton";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "ליד חדש" };

export default function Page() {
  return (
    <>
      <AdminPageHeader title="ליד חדש" description="הזנה ידנית של ליד. הסטטוס ההתחלתי הוא ״חדש״." />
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
  const products = await safe(getProducts);
  return <LeadAdminForm products={products?.rows ?? []} />;
}
