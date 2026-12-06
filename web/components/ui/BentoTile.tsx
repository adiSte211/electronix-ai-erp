import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Bento grid + tile. Grid: 1 column on mobile -> 2 on tablet -> 4 on desktop.
 * Tiles span columns/rows on larger screens only, so mobile is always a clean stack.
 */
export function BentoGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:gap-5", className)}>{children}</div>;
}

const colSpan = { 1: "", 2: "md:col-span-2", 3: "md:col-span-2 lg:col-span-3", 4: "md:col-span-2 lg:col-span-4" } as const;
const rowSpan = { 1: "", 2: "lg:row-span-2" } as const;

type BentoTileProps = {
  title?: ReactNode;
  /** Small label above the title (spec-sheet style), e.g. "דשבורד · היום". */
  eyebrow?: ReactNode;
  /** Top-end slot: a link or small button. */
  action?: ReactNode;
  cols?: keyof typeof colSpan;
  rows?: keyof typeof rowSpan;
  /** "ink" = dark navy tile for the one highlight per grid. */
  tone?: "surface" | "ink" | "soft";
  as?: "section" | "div" | "article" | "li";
  className?: string;
  bodyClassName?: string;
  children?: ReactNode;
  headingLevel?: 2 | 3;
};

export function BentoTile({
  title,
  eyebrow,
  action,
  cols = 1,
  rows = 1,
  tone = "surface",
  as: Tag = "section",
  className,
  bodyClassName,
  children,
  headingLevel = 2,
}: BentoTileProps) {
  const H = headingLevel === 2 ? "h2" : "h3";
  return (
    <Tag
      className={cn(
        "flex min-w-0 flex-col rounded-lg border p-5 sm:p-6",
        tone === "surface" && "border-line bg-surface shadow-sm",
        tone === "soft" && "border-primary-soft-2 bg-primary-soft",
        tone === "ink" && "on-ink border-ink bg-ink text-on-ink",
        colSpan[cols],
        rowSpan[rows],
        className,
      )}
    >
      {title || eyebrow || action ? (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0">
            {eyebrow ? (
              <p className={cn("mb-1 text-2xs font-semibold tracking-wide", tone === "ink" ? "text-on-ink-muted" : "text-fg-muted")}>{eyebrow}</p>
            ) : null}
            {title ? <H className={cn("text-base font-bold leading-snug", tone === "ink" && "text-on-ink")}>{title}</H> : null}
          </div>
          {action ? <div className="shrink-0">{action}</div> : null}
        </header>
      ) : null}
      <div className={cn("flex min-h-0 flex-1 flex-col", bodyClassName)}>{children}</div>
    </Tag>
  );
}
