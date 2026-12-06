import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Skeleton } from "./Skeleton";
import { BentoTile } from "./BentoTile";

type StatCardProps = {
  label: string;
  /** Already formatted (e.g. formatILS(12450)). */
  value?: ReactNode;
  /** Secondary line: "6 חשבוניות · ₪3,210 פתוחים" */
  detail?: ReactNode;
  icon?: ReactNode;
  tone?: "surface" | "ink" | "soft";
  cols?: 1 | 2;
  loading?: boolean;
  /** Optional attention state, e.g. invoices in error. */
  alert?: boolean;
  className?: string;
};

export function StatCard({ label, value, detail, icon, tone = "surface", cols = 1, loading, alert, className }: StatCardProps) {
  const onInk = tone === "ink";
  return (
    <BentoTile as="div" tone={tone} cols={cols} className={cn("justify-between", alert && "border-danger-fg/40", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className={cn("text-sm font-semibold", onInk ? "text-on-ink-muted" : "text-fg-2")}>{label}</p>
        {icon ? (
          <span
            aria-hidden="true"
            className={cn(
              "grid size-9 place-items-center rounded-md [&>svg]:size-[18px]",
              onInk ? "bg-ink-2 text-on-ink" : alert ? "bg-danger-bg text-danger-fg" : "bg-primary-soft text-primary-soft-fg",
            )}
          >
            {icon}
          </span>
        ) : null}
      </div>
      {loading ? (
        <div role="status" aria-busy="true" className="mt-6 space-y-2.5">
          <span className="sr-only">{`טוען: ${label}`}</span>
          <Skeleton className="h-9 w-3/5" />
          <Skeleton className="h-4 w-2/5" />
        </div>
      ) : (
        <div className="mt-6">
          <p className={cn("tabular text-[2rem] font-extrabold leading-none tracking-tight sm:text-[2.25rem]", onInk ? "text-on-ink" : "text-fg")}>{value}</p>
          {detail ? <p className={cn("mt-2 text-sm", onInk ? "text-on-ink-muted" : "text-fg-muted")}>{detail}</p> : null}
        </div>
      )}
    </BentoTile>
  );
}
