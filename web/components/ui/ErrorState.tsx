"use client";

import type { ReactNode } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "./Button";

type ErrorStateProps = {
  title?: string;
  /** Explain what happened and what to do, in plain Hebrew. */
  description?: ReactNode;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
};

export function ErrorState({
  title = "לא הצלחנו לטעון את הנתונים",
  description = "ייתכן שיש תקלה זמנית בחיבור. נסו שוב בעוד רגע.",
  onRetry,
  retrying,
  className,
}: ErrorStateProps) {
  return (
    <div role="alert" className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <span aria-hidden="true" className="mb-4 grid size-14 place-items-center rounded-lg bg-danger-bg text-danger-fg">
        <TriangleAlert className="size-6" strokeWidth={1.75} />
      </span>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1.5 max-w-sm text-fg-muted">{description}</p>
      {onRetry ? (
        <Button variant="secondary" className="mt-5" onClick={onRetry} loading={retrying} loadingLabel="מנסה שוב…" icon={<RotateCw aria-hidden="true" className="size-4" />}>
          נסו שוב
        </Button>
      ) : null}
    </div>
  );
}
