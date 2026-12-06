/**
 * Accessibility toolbar preferences. Stored in localStorage (essential, not a cookie).
 * Every visual change is a class on <html>; the widget never mutates page content.
 * CLASS_RULES drives BOTH the runtime and the inline <head> bootstrap (no flash on load).
 */

export type TextSize = 100 | 115 | 130 | 150;

export type A11yPrefs = {
  version: 1;
  textSize: TextSize;
  contrast: boolean;
  links: boolean;
  readable: boolean;
  noMotion: boolean;
};

export const A11Y_STORAGE_KEY = "ex_a11y_prefs_v1";
export const PRELOADER_SESSION_KEY = "ex_preloader_seen";

export const DEFAULT_PREFS: A11yPrefs = {
  version: 1,
  textSize: 100,
  contrast: false,
  links: false,
  readable: false,
  noMotion: false,
};

export const TEXT_SIZES: TextSize[] = [100, 115, 130, 150];

const CLASS_RULES: ReadonlyArray<readonly [string, (p: A11yPrefs) => boolean, string]> = [
  ["a11y-text-115", (p) => p.textSize === 115, "p.textSize===115"],
  ["a11y-text-130", (p) => p.textSize === 130, "p.textSize===130"],
  ["a11y-text-150", (p) => p.textSize === 150, "p.textSize===150"],
  ["a11y-contrast", (p) => p.contrast, "!!p.contrast"],
  ["a11y-links", (p) => p.links, "!!p.links"],
  ["a11y-readable", (p) => p.readable, "!!p.readable"],
  ["a11y-no-motion", (p) => p.noMotion, "!!p.noMotion"],
];

export function applyPrefs(prefs: A11yPrefs, el: HTMLElement = document.documentElement) {
  for (const [cls, test] of CLASS_RULES) el.classList.toggle(cls, test(prefs));
}

export function readPrefs(): A11yPrefs {
  try {
    const raw = localStorage.getItem(A11Y_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const p = JSON.parse(raw) as Partial<A11yPrefs>;
    if (p.version !== 1) return DEFAULT_PREFS;
    return { ...DEFAULT_PREFS, ...p, version: 1 };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function writePrefs(prefs: A11yPrefs) {
  try {
    localStorage.setItem(A11Y_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    /* storage blocked: preferences still apply for this page view */
  }
}

/**
 * Inline script for <head>: applies saved prefs before first paint, and marks the
 * preloader as already seen in this browser session (so it shows once per session).
 */
export const A11Y_BOOTSTRAP_SCRIPT =
  `(function(){var c=document.documentElement.classList;` +
  `try{if(sessionStorage.getItem(${JSON.stringify(PRELOADER_SESSION_KEY)}))c.add('ex-seen');` +
  `else sessionStorage.setItem(${JSON.stringify(PRELOADER_SESSION_KEY)},'1');}catch(e){}` +
  `try{var raw=localStorage.getItem(${JSON.stringify(A11Y_STORAGE_KEY)});if(!raw)return;` +
  `var p=JSON.parse(raw);if(p.version!==1)return;` +
  CLASS_RULES.map(([cls, , js]) => `c.toggle(${JSON.stringify(cls)},${js})`).join(";") +
  `}catch(e){}})();`;

/* ---------- Tiny external store (for useSyncExternalStore) ---------- */
type Listener = () => void;
const listeners = new Set<Listener>();
let cache: A11yPrefs | null = null;

export const prefsStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === A11Y_STORAGE_KEY) {
        cache = readPrefs();
        applyPrefs(cache);
        listener();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },
  getSnapshot(): A11yPrefs {
    if (!cache) cache = readPrefs();
    return cache;
  },
  getServerSnapshot(): A11yPrefs {
    return DEFAULT_PREFS;
  },
  set(next: A11yPrefs) {
    cache = next;
    writePrefs(next);
    applyPrefs(next);
    listeners.forEach((l) => l());
  },
};
