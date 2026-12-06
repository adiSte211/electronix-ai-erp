"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  /** Action buttons. Put the primary action last (it renders at the inline-end). */
  footer?: ReactNode;
  size?: "sm" | "md";
  className?: string;
};

/**
 * Modal dialog on the native <dialog> element: focus trap, Esc and top-layer for free.
 * Focus returns to the element that opened it. Clicking the backdrop closes it.
 */
export function Dialog({ open, onClose, title, description, children, footer, size = "md", className }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) {
      opener.current = document.activeElement as HTMLElement | null;
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [open]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const handleClose = () => {
      opener.current?.focus?.();
      if (open) onClose();
    };
    el.addEventListener("close", handleClose);
    return () => el.removeEventListener("close", handleClose);
  }, [open, onClose]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-describedby={description ? descId : undefined}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] rounded-xl border border-line bg-surface p-0 text-fg shadow-lg",
        "backdrop:bg-navy-900/45 open:animate-pop open:backdrop:animate-fade",
        size === "sm" ? "max-w-md" : "max-w-lg",
        className,
      )}
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-bold">
            {title}
          </h2>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            className="-me-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-md text-fg-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg"
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">סגירה</span>
          </button>
        </div>
        {description ? (
          <div id={descId} className="mt-1.5 text-fg-muted">
            {description}
          </div>
        ) : null}
        {children ? <div className="mt-5">{children}</div> : null}
      </div>
      {footer ? <div className="flex flex-wrap justify-end gap-3 border-t border-line bg-surface-2/50 px-6 py-4">{footer}</div> : null}
    </dialog>
  );
}
