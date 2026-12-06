import { cn } from "@/lib/cn";

/** Brand mark: an ink tile with three rising "signal" bars (reads right-to-left). */
export function LogoMark({ className, tone = "surface" }: { className?: string; tone?: "surface" | "ink" }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("size-8 shrink-0", className)}>
      <rect width="32" height="32" rx="9" fill={tone === "ink" ? "#2F5BEA" : "#0E1A2B"} />
      <rect x="19.5" y="17" width="4" height="7" rx="1.5" fill="#FFFFFF" opacity="0.65" />
      <rect x="13.5" y="13" width="4" height="11" rx="1.5" fill="#FFFFFF" opacity="0.85" />
      <rect x="7.5" y="8" width="4" height="16" rx="1.5" fill={tone === "ink" ? "#FFFFFF" : "#7FA0FF"} />
    </svg>
  );
}

/** Mark + Hebrew wordmark. Decorative text is real text, so it scales and translates. */
export function Logo({ tone = "surface", className }: { tone?: "surface" | "ink"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark tone={tone} />
      <span className={cn("text-[1.2rem] font-extrabold tracking-tight", tone === "ink" ? "text-on-ink" : "text-fg")}>אלקטרוניקס</span>
    </span>
  );
}
