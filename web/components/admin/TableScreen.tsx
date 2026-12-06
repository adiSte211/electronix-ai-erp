"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { DataTable, type Column } from "@/components/ui/DataTable";
import { EmptyState } from "@/components/ui/EmptyState";

export type FilterDef<T> = {
  param: string;
  label: string;
  allLabel: string;
  options: string[];
  get: (row: T) => string;
};

type Props<T> = {
  caption: string;
  searchLabel: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Text the search box matches against. */
  searchText: (row: T) => string;
  /** ISO date used for the newest/oldest sort. */
  sortDate?: (row: T) => string;
  filters?: FilterDef<T>[];
  emptyTitle: string;
  emptyDescription: string;
  emptyAction?: ReactNode;
};

const selectCls =
  "min-h-12 w-full rounded-md border border-control bg-surface px-3.5 text-base shadow-xs transition-[border-color,box-shadow] duration-150 hover:border-fg-2 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/35";

/**
 * Search + filters + sort for one table screen. State lives in the URL (?q=&status=&sort=), so
 * reload, back and shared links keep the view. Filtering is instant on the already-loaded rows.
 */
export function TableScreen<T>({ caption, searchLabel, columns, rows, rowKey, searchText, sortDate, filters = [], emptyTitle, emptyDescription, emptyAction }: Props<T>) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const searchId = useId();
  const searchRef = useRef<HTMLInputElement>(null);
  const urlQ = params.get("q") ?? "";
  const [q, setQ] = useState(urlQ);
  const sort = params.get("sort") === "oldest" ? "oldest" : "newest";

  function setParam(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // Debounced write of the search text to the URL.
  useEffect(() => {
    if (q === urlQ) return;
    const t = window.setTimeout(() => setParam("q", q.trim()), 250);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  // "/" focuses the search box (unless typing somewhere).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !el.isContentEditable) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const active = filters.filter((f) => params.get(f.param));
  const hasFilter = q.trim() !== "" || active.length > 0 || sort === "oldest";

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let out = rows.filter((r) => (!needle || searchText(r).toLowerCase().includes(needle)) && filters.every((f) => !params.get(f.param) || f.get(r) === params.get(f.param)));
    if (sortDate) {
      out = [...out].sort((a, b) => sortDate(a).localeCompare(sortDate(b)));
      if (sort === "newest") out.reverse();
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, q, params, sort]);

  function reset() {
    setQ("");
    router.replace(pathname, { scroll: false });
  }

  return (
    <div>
      <div role="search" className="mb-4 grid gap-3 sm:grid-cols-2 lg:flex lg:flex-wrap">
        <div className="relative sm:col-span-2 lg:min-w-72 lg:flex-1">
          <label htmlFor={searchId} className="sr-only">
            {searchLabel}
          </label>
          <Search aria-hidden="true" className="pointer-events-none absolute inset-y-0 start-3.5 my-auto size-[18px] text-fg-muted" />
          <input
            ref={searchRef}
            id={searchId}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-keyshortcuts="/"
            placeholder="חיפוש… (קיצור: /)"
            className="min-h-12 w-full rounded-md border border-control bg-surface pe-3.5 ps-11 text-base shadow-xs placeholder:text-fg-muted transition-[border-color,box-shadow] duration-150 hover:border-fg-2 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary/35"
          />
        </div>
        {filters.map((f) => (
          <div key={f.param} className="lg:w-48">
            <label htmlFor={`${searchId}-${f.param}`} className="sr-only">
              {f.label}
            </label>
            <select id={`${searchId}-${f.param}`} value={params.get(f.param) ?? ""} onChange={(e) => setParam(f.param, e.target.value)} className={selectCls}>
              <option value="">{f.allLabel}</option>
              {f.options.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        ))}
        {sortDate ? (
          <div className="lg:w-44">
            <label htmlFor={`${searchId}-sort`} className="sr-only">
              מיון לפי תאריך
            </label>
            <select id={`${searchId}-sort`} value={sort} onChange={(e) => setParam("sort", e.target.value === "oldest" ? "oldest" : "")} className={selectCls}>
              <option value="newest">מהחדש לישן</option>
              <option value="oldest">מהישן לחדש</option>
            </select>
          </div>
        ) : null}
        {hasFilter ? (
          <Button variant="ghost" onClick={reset} icon={<X aria-hidden="true" className="size-4" />}>
            איפוס סינון
          </Button>
        ) : null}
      </div>

      <p role="status" className="mb-3 text-sm text-fg-muted">
        {visible.length === rows.length ? `${rows.length} רשומות` : `מוצגות ${visible.length} מתוך ${rows.length} רשומות`}
      </p>

      <DataTable
        caption={caption}
        captionHidden
        columns={columns}
        rows={visible}
        rowKey={rowKey}
        empty={
          <div className="rounded-lg border border-line bg-surface">
            {rows.length === 0 ? (
              <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
            ) : (
              <EmptyState
                title="לא נמצאו תוצאות"
                description="נסו לשנות את החיפוש או את הסינון."
                action={
                  <Button variant="secondary" onClick={reset}>
                    איפוס סינון
                  </Button>
                }
              />
            )}
          </div>
        }
      />
    </div>
  );
}
