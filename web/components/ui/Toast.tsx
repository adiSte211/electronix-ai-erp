"use client";

import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type ToastTone = "success" | "error" | "info";
type ToastItem = { id: number; tone: ToastTone; title: string; description?: string };
type ToastApi = { toast: (t: Omit<ToastItem, "id">) => void; dismiss: (id: number) => void };

const ToastContext = createContext<ToastApi | null>(null);

/** const { toast } = useToast(); toast({ tone: "success", title: "הליד נשמר" }) */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

const DURATION = 6000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setItems((list) => list.filter((t) => t.id !== id)), []);
  const toast = useCallback((t: Omit<ToastItem, "id">) => {
    const id = nextId.current++;
    setItems((list) => [...list.slice(-2), { ...t, id }]);
  }, []);
  const api = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Two live regions: errors are assertive, everything else polite. Always mounted. */}
      <div data-floating className="pointer-events-none fixed inset-x-4 top-4 z-80 flex flex-col items-center gap-2 sm:inset-x-auto sm:end-6 sm:top-6 sm:items-end">
        <div role="status" aria-live="polite" className="flex w-full flex-col gap-2 sm:w-96">
          {items.filter((t) => t.tone !== "error").map((t) => <ToastCard key={t.id} item={t} onDismiss={dismiss} />)}
        </div>
        <div role="alert" aria-live="assertive" className="flex w-full flex-col gap-2 sm:w-96">
          {items.filter((t) => t.tone === "error").map((t) => <ToastCard key={t.id} item={t} onDismiss={dismiss} />)}
        </div>
      </div>
    </ToastContext.Provider>
  );
}

const toneStyle: Record<ToastTone, { icon: ReactNode; cls: string }> = {
  success: { icon: <CircleCheck aria-hidden="true" className="size-5 text-success-dot" />, cls: "" },
  error: { icon: <CircleAlert aria-hidden="true" className="size-5 text-danger-fg" />, cls: "border-danger-fg/30" },
  info: { icon: <Info aria-hidden="true" className="size-5 text-primary" />, cls: "" },
};

function ToastCard({ item, onDismiss }: { item: ToastItem; onDismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => onDismiss(item.id), item.tone === "error" ? DURATION * 1.5 : DURATION);
    return () => clearTimeout(t);
  }, [paused, item, onDismiss]);

  const s = toneStyle[item.tone];
  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn("pointer-events-auto flex animate-rise items-start gap-3 rounded-lg border border-line bg-surface p-4 shadow-lg", s.cls)}
    >
      <span className="mt-0.5 shrink-0">{s.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{item.title}</p>
        {item.description ? <p className="mt-0.5 text-sm text-fg-muted">{item.description}</p> : null}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        className="-m-2 grid size-11 shrink-0 place-items-center rounded-md text-fg-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg"
      >
        <X aria-hidden="true" className="size-4" />
        <span className="sr-only">סגירת ההודעה</span>
      </button>
    </div>
  );
}
