import { cn } from "@/lib/cn";

/** Decorative placeholder block. Wrap groups in <SkeletonGroup label="..."> for screen readers. */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block rounded-sm bg-surface-2 motion-safe:animate-pulse", className)} />;
}

export function SkeletonGroup({ label = "טוען…", className, children }: { label?: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-busy="true" aria-live="polite" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/** Ready-made skeleton for a table screen: 5 rows on desktop, cards on mobile. */
export function TableSkeleton({ rows = 5, label = "טוען נתונים…" }: { rows?: number; label?: string }) {
  return (
    <SkeletonGroup label={label} className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="hidden border-b border-line bg-surface-2/60 px-5 py-3.5 md:flex md:gap-6">
        <Skeleton className="h-3.5 w-[18%]" />
        <Skeleton className="h-3.5 w-[26%]" />
        <Skeleton className="h-3.5 w-[14%]" />
        <Skeleton className="h-3.5 w-[16%]" />
      </div>
      <ul className="divide-y divide-line">
        {Array.from({ length: rows }, (_, i) => (
          <li key={i} className="flex flex-col gap-2.5 px-5 py-4 md:flex-row md:items-center md:gap-6">
            <Skeleton className="h-4 w-2/5 md:w-[18%]" />
            <Skeleton className="h-4 w-3/5 md:w-[26%]" />
            <Skeleton className="h-4 w-1/4 md:w-[14%]" />
            <Skeleton className="h-6 w-20 rounded-full md:ms-auto" />
          </li>
        ))}
      </ul>
    </SkeletonGroup>
  );
}
