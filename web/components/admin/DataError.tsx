"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorState } from "@/components/ui/ErrorState";

/** Error state for a failed read: expires the cache, then re-renders the page. */
export function DataError({ title, description }: { title?: string; description?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <div className="rounded-lg border border-line bg-surface">
      <ErrorState
        title={title}
        description={description}
        retrying={busy}
        onRetry={async () => {
          setBusy(true);
          await fetch("/api/admin/refresh", { method: "POST" }).catch(() => null);
          router.refresh();
          setTimeout(() => setBusy(false), 1500);
        }}
      />
    </div>
  );
}
