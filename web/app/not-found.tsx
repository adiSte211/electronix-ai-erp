import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = {
  title: "העמוד לא נמצא",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex flex-1 items-center outline-none">
        <div className="mx-auto w-full max-w-[80rem] px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <p dir="ltr" className="text-end font-mono text-sm font-semibold text-primary">
                ERROR 404
              </p>
              <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">העמוד הזה לא נמצא</h1>
              <p className="mt-4 max-w-lg text-lg text-fg-2">
                ייתכן שהקישור שגוי או שהעמוד הועבר. אפשר לחזור לדף הבית, או להיכנס לממשק הניהול.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/" size="lg">
                  לדף הבית
                </ButtonLink>
                <ButtonLink href="/admin" size="lg" variant="secondary">
                  לדשבורד הניהול
                </ButtonLink>
              </div>
            </div>
            {/* A disconnected "cable" — decorative */}
            <svg aria-hidden="true" viewBox="0 0 220 160" className="hidden w-72 text-fg md:block">
              <path d="M10 80h60a14 14 0 0 1 14 14v0" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
              <rect x="80" y="62" width="34" height="36" rx="8" fill="none" stroke="currentColor" strokeWidth="3" />
              <path d="M114 72h10M114 88h10" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              <path d="M150 70l8 8m0-8-8 8" stroke="var(--color-primary)" strokeWidth="3" strokeLinecap="round" />
              <rect x="170" y="58" width="30" height="44" rx="8" fill="none" stroke="currentColor" strokeWidth="3" />
              <path d="M178 72v16M192 72v16" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
            </svg>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
