/**
 * Branded preloader. Pure CSS (see .ex-preloader in globals.css): fades out by ~1.1s even
 * without JS, shows once per browser session, and is not rendered at all under
 * prefers-reduced-motion or the toolbar's "stop animations".
 */
export function Preloader() {
  return (
    <div className="ex-preloader" role="status" aria-busy="true" aria-live="polite" data-floating>
      <div className="flex flex-col items-center gap-5">
        <svg viewBox="0 0 64 64" aria-hidden="true" className="ex-preloader__mark size-16">
          <rect width="64" height="64" rx="18" fill="var(--color-ink)" />
          <rect className="ex-led" x="39" y="34" width="8" height="14" rx="3" fill="#FFFFFF" opacity="0.65" />
          <rect className="ex-led" x="28" y="26" width="8" height="22" rx="3" fill="#FFFFFF" opacity="0.85" />
          <rect className="ex-led" x="17" y="16" width="8" height="32" rx="3" fill="#7FA0FF" />
        </svg>
        <div aria-hidden="true" className="h-0.5 w-24 overflow-hidden rounded-full bg-line">
          <div className="ex-preloader__bar h-full w-full rounded-full bg-primary" />
        </div>
        <span className="sr-only">טוען את אלקטרוניקס…</span>
      </div>
    </div>
  );
}
