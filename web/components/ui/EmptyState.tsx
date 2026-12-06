import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/cn";

type EmptyStateProps = {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  /** One clear next step, e.g. <ButtonLink href="/admin/leads/new">ליד חדש</ButtonLink> */
  action?: ReactNode;
  className?: string;
};

export function EmptyState({ title, description, icon, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <span aria-hidden="true" className="mb-4 grid size-14 place-items-center rounded-lg border border-dashed border-line-strong bg-surface-2 text-fg-muted">
        {icon ?? <Inbox className="size-6" strokeWidth={1.75} />}
      </span>
      <h3 className="text-lg font-bold">{title}</h3>
      {description ? <p className="mt-1.5 max-w-sm text-fg-muted">{description}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
