"use client";

import Link from "next/link";
import { Accessibility, Contrast, Link2, Pause, RotateCcw, Type, X, type LucideIcon } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_PREFS, TEXT_SIZES, prefsStore, type A11yPrefs, type TextSize } from "@/lib/a11y-prefs";
import { cn } from "@/lib/cn";

type BoolKey = "contrast" | "links" | "readable" | "noMotion";

const TOGGLES: Array<{ key: BoolKey; label: string; icon: LucideIcon; on: string; off: string }> = [
  { key: "contrast", label: "ניגודיות גבוהה", icon: Contrast, on: "ניגודיות גבוהה הופעלה", off: "ניגודיות גבוהה כובתה" },
  { key: "links", label: "הדגשת קישורים", icon: Link2, on: "הדגשת קישורים הופעלה", off: "הדגשת קישורים כובתה" },
  { key: "readable", label: "גופן קריא", icon: Type, on: "גופן קריא הופעל", off: "גופן קריא כובה" },
  { key: "noMotion", label: "עצירת אנימציות", icon: Pause, on: "האנימציות נעצרו", off: "האנימציות הופעלו מחדש" },
];

const SIZE_LABEL: Record<TextSize, string> = { 100: "רגיל", 115: "גדול", 130: "גדול מאוד", 150: "ענק" };

/**
 * Own accessibility toolbar (not an overlay): sticky button at the bottom-right
 * (inline-start in RTL) that opens a non-modal panel. Choices persist in localStorage
 * and are applied as classes on <html>. Esc closes and returns focus; Alt+A toggles.
 */
export function A11yToolbar() {
  const prefs = useSyncExternalStore(prefsStore.subscribe, prefsStore.getSnapshot, prefsStore.getServerSnapshot);
  const [open, setOpen] = useState(false);
  const [announce, setAnnounce] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const panelId = useId();
  const titleId = useId();

  const close = useCallback((returnFocus = true) => {
    setOpen(false);
    if (returnFocus) triggerRef.current?.focus();
  }, []);

  // Alt+A anywhere (physical key, layout independent) toggles the panel.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.code === "KeyA") {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // When open: focus moves into the panel; Esc and outside clicks close it.
  useEffect(() => {
    if (!open) return;
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !triggerRef.current?.contains(t)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open, close]);

  const update = (patch: Partial<A11yPrefs>, message: string) => {
    prefsStore.set({ ...prefsStore.getSnapshot(), ...patch });
    setAnnounce(message);
  };

  const anyActive = prefs.textSize !== 100 || TOGGLES.some((t) => prefs[t.key]);

  return (
    <div data-floating>
      {/* Live region lives outside the panel so late announcements survive closing. */}
      <p role="status" aria-live="polite" className="sr-only">
        {announce}
      </p>

      <button
        ref={triggerRef}
        id="a11y-trigger"
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-keyshortcuts="Alt+A"
        onClick={() => setOpen((o) => !o)}
        style={{ insetBlockEnd: "calc(1rem + var(--ex-cookie-h, 0px))" }}
        className={cn(
          "on-ink fixed start-4 z-60 grid size-13 place-items-center rounded-[1.1rem] bg-ink text-on-ink shadow-lg",
          "transition-[transform,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:bg-ink-2 active:translate-y-0 active:scale-95 sm:start-6",
        )}
      >
        <Accessibility aria-hidden="true" className="size-6" strokeWidth={1.9} />
        <span className="sr-only">{open ? "סגירת תפריט הנגישות" : "פתיחת תפריט הנגישות"}</span>
        {anyActive ? <span aria-hidden="true" className="absolute -end-0.5 -top-0.5 size-3 rounded-full border-2 border-surface bg-focus-on-ink" /> : null}
      </button>

      <div
        ref={panelRef}
        id={panelId}
        role="dialog"
        aria-modal="false"
        aria-labelledby={titleId}
        hidden={!open}
        style={{ insetBlockEnd: "calc(5.5rem + var(--ex-cookie-h, 0px))" }}
        className="fixed start-4 z-60 max-h-[calc(100dvh-7rem)] w-[min(23rem,calc(100vw-2rem))] animate-pop overflow-y-auto rounded-xl border border-line bg-surface p-5 text-fg shadow-lg sm:start-6"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 id={titleId} ref={headingRef} tabIndex={-1} className="text-lg font-bold outline-none">
            התאמות נגישות
          </h2>
          <button
            type="button"
            onClick={() => close()}
            className="-me-2 grid size-11 place-items-center rounded-md text-fg-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg"
          >
            <X aria-hidden="true" className="size-5" />
            <span className="sr-only">סגירת תפריט הנגישות</span>
          </button>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-semibold text-fg-2">גודל טקסט</legend>
          <div className="grid grid-cols-4 gap-1 rounded-md bg-surface-2 p-1">
            {TEXT_SIZES.map((size) => (
              <label key={size} className="relative">
                <input
                  type="radio"
                  name="a11y-text-size"
                  value={size}
                  checked={prefs.textSize === size}
                  onChange={() => update({ textSize: size }, `גודל טקסט: ${SIZE_LABEL[size]}`)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "flex min-h-11 cursor-pointer flex-col items-center justify-center rounded-sm text-center leading-tight transition-colors duration-150",
                    "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-focus",
                    prefs.textSize === size ? "bg-surface font-bold text-fg shadow-xs" : "text-fg-2 hover:text-fg",
                  )}
                >
                  <span aria-hidden="true" className="font-bold" style={{ fontSize: `${0.8 + (TEXT_SIZES.indexOf(size) * 0.14)}rem` }}>
                    א
                  </span>
                  <span className="text-2xs">{SIZE_LABEL[size]}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-4 grid grid-cols-2 gap-2">
          {TOGGLES.map(({ key, label, icon: Icon, on, off }) => {
            const active = prefs[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => update({ [key]: !active } as Partial<A11yPrefs>, active ? off : on)}
                className={cn(
                  "flex min-h-20 flex-col items-start justify-between gap-2 rounded-md border p-3 text-start text-sm font-semibold transition-[background-color,border-color,transform] duration-150 ease-out active:scale-[0.98]",
                  active ? "border-primary bg-primary-soft text-primary-soft-fg" : "border-line-strong bg-surface text-fg hover:border-fg-2",
                )}
              >
                <span className="flex w-full items-center justify-between">
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                  <span aria-hidden="true" className={cn("text-2xs font-bold", active ? "text-primary-soft-fg" : "text-fg-muted")}>
                    {active ? "פעיל" : "כבוי"}
                  </span>
                </span>
                {label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
          <button
            type="button"
            onClick={() => update(DEFAULT_PREFS, "כל התאמות הנגישות אופסו")}
            className="flex min-h-11 items-center gap-2 rounded-md px-2 text-sm font-semibold text-fg-2 transition-colors duration-150 hover:bg-surface-2 hover:text-fg"
          >
            <RotateCcw aria-hidden="true" className="size-4" />
            איפוס הגדרות
          </button>
          <Link
            href="/accessibility"
            onClick={() => close(false)}
            className="flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
          >
            הצהרת נגישות
          </Link>
        </div>
        <p className="mt-2 text-2xs text-fg-muted">קיצור מקלדת לפתיחה וסגירה: Alt+A</p>
      </div>
    </div>
  );
}
