import Link from "next/link";
import { Logo } from "./Logo";
import { CookieSettingsButton } from "./CookieSettingsButton";
import { BUSINESS } from "@/lib/business";

const linkCls =
  "inline-flex min-h-11 items-center text-[0.9375rem] text-fg-2 underline-offset-4 transition-colors duration-150 hover:text-fg hover:underline";

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-surface">
      {/* Extra bottom padding keeps the floating accessibility button off the last links. */}
      <div className="mx-auto grid max-w-[80rem] gap-8 px-4 pb-24 pt-10 sm:px-6 md:grid-cols-[1fr_auto] md:items-end md:pb-12 lg:px-8">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-[0.9375rem] text-fg-muted">אביזרי אלקטרוניקה לבית, לעבודה ולדרך.</p>
          <p className="mt-6 text-sm text-fg-muted">
            © <span className="tabular">2026</span> אלקטרוניקס בע״מ
          </p>
        </div>
        <nav aria-label="מדיניות ונגישות">
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            <li>
              <Link href="/accessibility" className={linkCls}>
                הצהרת נגישות
              </Link>
            </li>
            <li>
              <a href={BUSINESS.telegramUrl} target="_blank" rel="noopener noreferrer" className={linkCls}>
                שירות לקוחות בטלגרם
                <span className="sr-only">(נפתח בלשונית חדשה)</span>
              </a>
            </li>
            <li>
              <Link href="/policy" className={linkCls}>
                מדיניות החנות
              </Link>
            </li>
            <li>
              <Link href="/privacy" className={linkCls}>
                מדיניות פרטיות
              </Link>
            </li>
            <li>
              <CookieSettingsButton className={linkCls + " cursor-pointer"} />
            </li>
            <li>
              <Link href="/login" className={linkCls}>
                כניסת מנהל
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}
