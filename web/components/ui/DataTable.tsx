import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * DataTable: a real <table> (caption + scope) from 768px up, labelled cards below 768px.
 * No horizontal page scroll on mobile. Both renderings come from the same column config.
 */
export type Column<T> = {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Numbers / amounts: tabular figures, aligned to the end. */
  numeric?: boolean;
  /** Text that is LTR inside Hebrew (IDs, emails, phones). */
  ltr?: boolean;
  /** Shown as the card title on mobile (use for the name column). */
  primary?: boolean;
  /** Hide on mobile cards (keep cards short). */
  hideOnMobile?: boolean;
  className?: string;
};

type DataTableProps<T> = {
  caption: string;
  /** Visually hide the caption when the page heading already says the same. */
  captionHidden?: boolean;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Slot for an actions cell/footer on each mobile card. */
  className?: string;
  /** Rendered instead of the table when rows is empty. */
  empty?: ReactNode;
};

export function DataTable<T>({ caption, captionHidden, columns, rows, rowKey, className, empty }: DataTableProps<T>) {
  if (rows.length === 0 && empty) return <>{empty}</>;
  const primary = columns.find((c) => c.primary) ?? columns[0];
  const rest = columns.filter((c) => c !== primary && !c.hideOnMobile);

  return (
    <div className={cn("min-w-0", className)}>
      {/* Desktop / tablet */}
      <div className="hidden overflow-hidden rounded-lg border border-line bg-surface shadow-sm md:block">
        <table className="w-full border-collapse text-start text-[0.9375rem]">
          <caption className={cn("px-5 pb-1 pt-4 text-start text-base font-bold", captionHidden && "sr-only")}>{caption}</caption>
          <thead>
            <tr className="border-b border-line bg-surface-2/70">
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  className={cn("px-5 py-3 text-start text-sm font-semibold text-fg-2", c.numeric && "text-end", c.className)}
                >
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={rowKey(row)} className="transition-colors duration-150 hover:bg-surface-2/50">
                {columns.map((c, i) => {
                  const content = (
                    <span dir={c.ltr ? "ltr" : undefined} className={cn(c.ltr && "inline-block")}>
                      {c.cell(row)}
                    </span>
                  );
                  const cls = cn("px-5 py-3.5 align-middle", c.numeric && "tabular text-end", c.primary && "font-semibold", c.className);
                  return i === 0 ? (
                    <th key={c.key} scope="row" className={cn(cls, "text-start font-semibold")}>
                      {content}
                    </th>
                  ) : (
                    <td key={c.key} className={cls}>
                      {content}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="md:hidden">
        <h2 className={cn("mb-3 text-base font-bold", captionHidden && "sr-only")}>{caption}</h2>
        <ul className="space-y-3">
          {rows.map((row) => (
            <li key={rowKey(row)} className="rounded-lg border border-line bg-surface p-4 shadow-sm">
              <p className="mb-3 text-base font-bold" dir={primary.ltr ? "ltr" : undefined}>
                {primary.cell(row)}
              </p>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[0.9375rem]">
                {rest.map((c) => (
                  <div key={c.key} className="contents">
                    <dt className="text-fg-muted">{c.header}</dt>
                    <dd className={cn("min-w-0 break-words text-fg", c.numeric && "tabular")}>
                      <span dir={c.ltr ? "ltr" : undefined}>{c.cell(row)}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
