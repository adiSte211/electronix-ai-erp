import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminPageHeader } from "@/components/admin/AdminShell";
import { DataError } from "@/components/admin/DataError";
import { ProductsTable } from "@/components/admin/tables";
import { TableSkeleton } from "@/components/ui/Skeleton";
import { getProducts, safe } from "@/lib/server/n8n";
import { requireSession } from "@/lib/server/session";

export const metadata: Metadata = { title: "מוצרים" };

export default function Page() {
  return (
    <>
      <AdminPageHeader title="מוצרים" description="קטלוג המוצרים (לקריאה בלבד, מנוהל ב-Airtable)." />
      <Suspense fallback={<TableSkeleton />}>
        <Content />
      </Suspense>
    </>
  );
}

async function Content() {
  await requireSession();
  const data = await safe(getProducts);
  if (!data) return <DataError />;
  return <ProductsTable rows={data.rows} />;
}
