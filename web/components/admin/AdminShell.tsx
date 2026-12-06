"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import {
  LayoutGrid,
  ListChecks,
  LogOut,
  Menu,
  MessagesSquare,
  Package,
  ReceiptText,
  ShoppingBag,
  UserRoundPlus,
  UsersRound,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Logo } from "@/components/site/Logo";

export const ADMIN_NAV = [
  { href: "/admin", label: "דשבורד", icon: LayoutGrid },
  { href: "/admin/leads", label: "לידים", icon: UserRoundPlus },
  { href: "/admin/customers", label: "לקוחות", icon: UsersRound },
  { href: "/admin/orders", label: "הזמנות", icon: ShoppingBag },
  { href: "/admin/invoices", label: "חשבוניות", icon: ReceiptText },
  { href: "/admin/products", label: "מוצרים", icon: Package },
  { href: "/admin/tasks", label: "משימות", icon: ListChecks },
  { href: "/admin/assistant", label: "העוזר החכם", icon: MessagesSquare },
] as const;

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/");
}

function NavList({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1">
      {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group flex min-h-11 items-center gap-3 rounded-md px-3 text-[0.9375rem] font-medium transition-colors duration-150",
                active ? "bg-on-ink/10 text-on-ink" : "text-on-ink-muted hover:bg-on-ink/5 hover:text-on-ink",
              )}
            >
              <span
                aria-hidden="true"
                className={cn("h-5 w-0.5 rounded-full transition-opacity duration-150", active ? "bg-focus-on-ink opacity-100" : "opacity-0")}
              />
              <Icon aria-hidden="true" className="size-[18px] shrink-0" strokeWidth={1.75} />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function LogoutButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await fetch("/api/auth/logout", { method: "POST" });
        } finally {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/login"); // full reload drops every cached admin view
        }
      }}
      className="flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-[0.9375rem] font-medium text-on-ink-muted transition-colors duration-150 hover:bg-on-ink/5 hover:text-on-ink disabled:opacity-60"
    >
      <LogOut aria-hidden="true" className="size-[18px] rtl:-scale-x-100" strokeWidth={1.75} />
      {busy ? "יוצא…" : "יציאה"}
    </button>
  );
}

/** Bottom padding keeps every link above the floating accessibility button (bottom-right). */
function SidebarFooter() {
  return (
    <div className="space-y-1 border-t border-on-ink/10 pb-20 pt-4">
      <LogoutButton />
      <p className="flex flex-wrap gap-x-3 px-3 text-sm text-on-ink-muted">
        <Link href="/accessibility" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
          הצהרת נגישות
        </Link>
        <Link href="/privacy" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-on-ink hover:underline">
          מדיניות פרטיות
        </Link>
      </p>
    </div>
  );
}

/**
 * Admin shell: navy sidebar at the inline-start (right in RTL) from 1024px up;
 * top bar + slide-in drawer (native modal <dialog>) below 1024px. "יציאה" always reachable.
 */
export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "/admin";
  const drawer = useRef<HTMLDialogElement>(null);
  const close = () => drawer.current?.close();

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16.5rem_1fr]">
      {/* Desktop sidebar */}
      <aside className="on-ink sticky top-0 hidden h-dvh flex-col bg-ink px-4 py-5 text-on-ink lg:flex">
        <Link href="/admin" className="mb-8 flex min-h-11 items-center rounded-md px-2">
          <Logo tone="ink" />
          <span className="sr-only">לדשבורד</span>
        </Link>
        <nav aria-label="ניווט ניהול" className="flex-1 overflow-y-auto">
          <NavList pathname={pathname} />
        </nav>
        <SidebarFooter />
      </aside>

      {/* Mobile / tablet top bar */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-surface/95 px-4 backdrop-blur lg:hidden">
        <Link href="/admin" className="flex min-h-11 items-center rounded-md">
          <Logo />
          <span className="sr-only">לדשבורד</span>
        </Link>
        <button
          type="button"
          onClick={() => drawer.current?.showModal()}
          aria-haspopup="dialog"
          className="grid size-11 place-items-center rounded-md border border-line text-fg transition-colors duration-150 hover:bg-surface-2"
        >
          <Menu aria-hidden="true" className="size-5" />
          <span className="sr-only">פתיחת תפריט</span>
        </button>
      </header>

      <dialog
        ref={drawer}
        aria-label="תפריט ניהול"
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="ex-drawer on-ink m-0 me-auto h-dvh max-h-none w-[min(20rem,86vw)] bg-ink p-0 text-on-ink backdrop:bg-navy-900/50 lg:hidden"
      >
        <div className="flex h-full flex-col px-4 py-4">
          <div className="mb-6 flex items-center justify-between">
            <Logo tone="ink" />
            <button
              type="button"
              onClick={close}
              className="grid size-11 place-items-center rounded-md text-on-ink-muted transition-colors duration-150 hover:bg-on-ink/5 hover:text-on-ink"
            >
              <X aria-hidden="true" className="size-5" />
              <span className="sr-only">סגירת התפריט</span>
            </button>
          </div>
          <nav aria-label="ניווט ניהול" className="flex-1 overflow-y-auto">
            <NavList pathname={pathname} onNavigate={close} />
          </nav>
          <SidebarFooter />
        </div>
      </dialog>

      <div className="min-w-0">
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[90rem] px-4 pb-28 pt-6 outline-none sm:px-6 lg:px-10 lg:pt-10">
          {children}
        </main>
      </div>
    </div>
  );
}

/** Page header used by every admin screen: title, short description, one primary action. */
export function AdminPageHeader({ title, description, action }: { title: string; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[1.75rem] font-extrabold leading-tight tracking-tight sm:text-[2rem]">{title}</h1>
        {description ? <p className="mt-1 text-fg-muted">{description}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
