import type { ReactNode } from "react";
import { FileWarning } from "lucide-react";

/** Shared layout for legal / statement pages: readable measure, draft banner, updated date. */
export function LegalPage({
  title,
  intro,
  updated,
  draftNote,
  children,
}: {
  title: string;
  intro?: ReactNode;
  updated: string;
  draftNote?: ReactNode;
  children: ReactNode;
}) {
  return (
    <article className="mx-auto max-w-[46rem] px-4 pb-20 pt-10 sm:px-6 sm:pt-16">
      <p className="text-sm font-semibold text-primary">מסמך</p>
      <h1 className="mt-1 text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm text-fg-muted">
        עודכן לאחרונה: <time className="tabular">{updated}</time>
      </p>
      {draftNote ? (
        <div role="note" className="mt-6 flex items-start gap-3 rounded-md border border-warning-dot/40 bg-warning-bg p-4 text-warning-fg">
          <FileWarning aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div className="text-[0.9375rem] leading-relaxed">{draftNote}</div>
        </div>
      ) : null}
      {intro ? <div className="mt-8 text-lg leading-relaxed text-fg-2">{intro}</div> : null}
      <div className="legal mt-10 space-y-10">{children}</div>
    </article>
  );
}

export function LegalSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-line pt-8">
      <h2 id={id} className="text-2xl font-bold">
        {title}
      </h2>
      <div className="mt-4 space-y-4 leading-relaxed text-fg-2 [&_li]:ps-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:ps-6">{children}</div>
    </section>
  );
}
