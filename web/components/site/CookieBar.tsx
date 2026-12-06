"use client";

import Link from "next/link";
import { Cookie } from "lucide-react";
import { useEffect, useId, useRef, useSyncExternalStore } from "react";

/**
 * Cookie notice. The site sets only one essential cookie (admin session) and uses
 * localStorage for accessibility preferences — no analytics, no ads — so this is a
 * notice with an "OK" button (see .brain/project.md, Privacy plan). If a non-essential
 * tool is ever added, switch to equal "אישור" / "דחייה" buttons and block it until consent.
 *
 * Shown on the first visit; reopened from the footer via openCookieSettings().
 */
const STORAGE_KEY = "ex_cookie_notice_v1";
const OPEN_EVENT = "ex:open-cookie-settings";

export function openCookieSettings() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

/* ---- external store: visible when not acknowledged, or reopened on demand ---- */
let reopened = false;
let acknowledgedCache: boolean | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function readAck(): boolean {
  if (acknowledgedCache === null) {
    try {
      acknowledgedCache = localStorage.getItem(STORAGE_KEY) !== null;
    } catch {
      acknowledgedCache = false;
    }
  }
  return acknowledgedCache;
}

const store = {
  subscribe(l: () => void) {
    listeners.add(l);
    const onOpen = () => {
      reopened = true;
      emit();
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      listeners.delete(l);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  },
  getSnapshot: () => reopened || !readAck(),
  getServerSnapshot: () => false,
  acknowledge() {
    try {
      localStorage.setItem(STORAGE_KEY, new Date().toISOString());
    } catch {
      /* storage blocked: hide for this page view only */
    }
    acknowledgedCache = true;
    reopened = false;
    emit();
  },
};

export function CookieBar() {
  const visible = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
  const ref = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  // Move focus into the notice when it appears; keep floating UI above it.
  useEffect(() => {
    const root = document.documentElement;
    const el = ref.current;
    if (!visible || !el) {
      root.style.removeProperty("--ex-cookie-h");
      return;
    }
    opener.current = document.activeElement as HTMLElement | null;
    // Wait for the preloader (≤ ~1.1s) on the first automatic show so focus is not lost under it.
    const delay = reopened || document.documentElement.classList.contains("ex-seen") ? 0 : 1150;
    const t = window.setTimeout(() => el.focus({ preventScroll: true }), delay);
    const ro = new ResizeObserver(() => {
      const isMobile = window.matchMedia("(max-width: 639px)").matches;
      root.style.setProperty("--ex-cookie-h", isMobile ? `${el.offsetHeight + 12}px` : "0px");
    });
    ro.observe(el);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
    };
  }, [visible]);

  if (!visible) return null;

  const dismiss = () => {
    store.acknowledge();
    const back = opener.current;
    if (back && back !== document.body && document.contains(back)) back.focus();
    else document.getElementById("main")?.focus({ preventScroll: true });
  };

  return (
    <div
      ref={ref}
      data-floating
      role="dialog"
      aria-modal="false"
      aria-labelledby={titleId}
      aria-describedby={descId}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") dismiss();
      }}
      className="fixed inset-x-3 bottom-3 z-50 animate-rise rounded-xl border border-line bg-surface p-4 shadow-lg outline-none focus-visible:ring-3 focus-visible:ring-primary/30 sm:inset-x-auto sm:end-6 sm:bottom-6 sm:w-[25rem] sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span aria-hidden="true" className="mt-0.5 hidden size-9 shrink-0 place-items-center rounded-md bg-primary-soft text-primary-soft-fg sm:grid">
          <Cookie className="size-[18px]" strokeWidth={1.75} />
        </span>
        <div className="min-w-0">
          <h2 id={titleId} className="font-bold">
            עוגיות באתר
          </h2>
          <p id={descId} className="mt-1 text-[0.9375rem] leading-relaxed text-fg-2">
            אנחנו משתמשים רק בעוגייה חיונית אחת, להתחברות של מנהל האתר, ושומרים את העדפות הנגישות שלכם בדפדפן. אין עוגיות פרסום או מעקב.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button
              type="button"
              onClick={dismiss}
              className="min-h-11 rounded-md bg-primary px-5 font-semibold text-on-primary transition-[background-color,transform] duration-150 ease-out hover:bg-primary-hover active:scale-[0.98]"
            >
              הבנתי
            </button>
            <Link href="/privacy" className="inline-flex min-h-11 items-center text-[0.9375rem] font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
              מדיניות הפרטיות
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
