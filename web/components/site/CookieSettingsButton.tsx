"use client";

import { openCookieSettings } from "./CookieBar";

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openCookieSettings} aria-haspopup="dialog" className={className}>
      הגדרות עוגיות
    </button>
  );
}
