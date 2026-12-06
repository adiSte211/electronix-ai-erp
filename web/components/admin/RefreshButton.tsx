"use client";

import { RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";

export function RefreshButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [pending, start] = useTransition();
  return (
    <Button
      variant="secondary"
      loading={busy || pending}
      loadingLabel="מרענן…"
      icon={<RefreshCw aria-hidden="true" className="size-4" />}
      onClick={async () => {
        setBusy(true);
        await fetch("/api/admin/refresh", { method: "POST" }).catch(() => null);
        start(() => router.refresh());
        setBusy(false);
      }}
    >
      רענון נתונים
    </Button>
  );
}
