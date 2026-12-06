import { cn } from "@/lib/cn";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

/**
 * Hebrew status vocabularies from .brain/project.md -> semantic tone.
 * The label text is always shown; color + the "LED" dot are secondary cues.
 */
export const STATUS_TONES = {
  lead: { "חדש": "info", "נשלח מייל": "warning", "ענה": "success", "לא רלוונטי": "neutral" },
  invoice: { "בתור הפקה": "warning", "הופק": "info", "שולם": "success", "שגיאה": "danger" },
  order: { "חדשה": "info", "בטיפול": "warning", "נשלחה": "info", "הושלמה": "success", "בוטלה": "neutral" },
  task: { "פתוחה": "info", "בביצוע": "warning", "הושלמה": "success" },
  priority: { "נמוכה": "neutral", "רגילה": "info", "גבוהה": "danger" },
  stock: { "במלאי": "success", "אזל מהמלאי": "neutral" },
} as const satisfies Record<string, Record<string, Tone>>;

export type StatusKind = keyof typeof STATUS_TONES;

const toneClasses: Record<Tone, { pill: string; dot: string }> = {
  success: { pill: "bg-success-bg text-success-fg", dot: "bg-success-dot" },
  warning: { pill: "bg-warning-bg text-warning-fg", dot: "bg-warning-dot" },
  danger: { pill: "bg-danger-bg text-danger-fg", dot: "bg-danger-dot" },
  info: { pill: "bg-info-bg text-info-fg", dot: "bg-info-dot" },
  neutral: { pill: "bg-neutral-bg text-neutral-fg", dot: "bg-neutral-dot" },
};

export function toneFor(kind: StatusKind, status: string): Tone {
  return (STATUS_TONES[kind] as Record<string, Tone>)[status] ?? "neutral";
}

type StatusBadgeProps = {
  status: string;
  /** Which vocabulary the status belongs to. Omit and pass `tone` for ad-hoc badges. */
  kind?: StatusKind;
  tone?: Tone;
  /** Animated dot for in-progress states (e.g. "בתור הפקה"). Static under reduced motion. */
  pulse?: boolean;
  className?: string;
};

export function StatusBadge({ status, kind, tone, pulse, className }: StatusBadgeProps) {
  const t = tone ?? (kind ? toneFor(kind, status) : "neutral");
  const c = toneClasses[t];
  return (
    <span
      data-badge
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-transparent px-2.5 py-0.5 text-sm font-medium leading-6",
        c.pill,
        className,
      )}
    >
      <span aria-hidden="true" className="relative inline-flex size-2">
        {pulse ? <span className={cn("absolute inset-0 rounded-full opacity-60 motion-safe:animate-ping", c.dot)} /> : null}
        <span className={cn("relative size-2 rounded-full", c.dot)} />
      </span>
      {status}
    </span>
  );
}
