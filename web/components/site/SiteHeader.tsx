import Link from "next/link";
import { ArrowRight, LockKeyhole } from "lucide-react";
import { Logo } from "./Logo";
import { buttonClasses } from "@/components/ui/Button";

const NAV = [
  { href: "/#products", label: "מוצרים" },
  { href: "/#how", label: "איך זה עובד" },
  { href: "/#lead", label: "השארת פרטים" },
];

export function SiteHeader({ showNav = true, showLogin = true }: { showNav?: boolean; showLogin?: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[80rem] items-center justify-between gap-4 px-4 sm:h-[4.5rem] sm:px-6 lg:px-8">
        <Link href="/" className="flex min-h-11 items-center rounded-md">
          <Logo />
          <span className="sr-only">לדף הבית</span>
        </Link>
        {showNav ? (
          <nav aria-label="ניווט ראשי" className="hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    className="inline-flex min-h-11 items-center rounded-md px-3.5 text-[0.9375rem] font-medium text-fg-2 transition-colors duration-150 hover:bg-surface-2 hover:text-fg"
                  >
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {showLogin ? (
          <Link href="/login" data-button className={buttonClasses("secondary", "sm", "gap-2")}>
            <LockKeyhole aria-hidden="true" className="size-4" strokeWidth={2} />
            כניסת מנהל
          </Link>
        ) : (
          <Link href="/" data-button className={buttonClasses("ghost", "sm", "gap-2")}>
            <ArrowRight aria-hidden="true" className="size-4 ltr:rotate-180" strokeWidth={2} />
            חזרה לאתר
          </Link>
        )}
      </div>
    </header>
  );
}
