import type { CatalogItem } from "@/lib/catalog";
import { cn } from "@/lib/cn";

/**
 * Line illustrations of the products (decorative, aria-hidden). One stroke weight,
 * ink lines with a single brand-blue "signal" accent — consistent across all six.
 * Replace with real product photos (with Hebrew alt text) when the owner supplies them.
 */
const S = { fill: "none", stroke: "currentColor", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ACCENT = "var(--color-primary)";

const ART: Record<CatalogItem["art"], React.ReactNode> = {
  headphones: (
    <>
      <path {...S} d="M28 68V58a32 32 0 0 1 64 0v10" />
      <path {...S} d="M34 60a26 26 0 0 1 52 0" opacity="0.35" />
      <rect {...S} x="20" y="62" width="20" height="32" rx="9" />
      <rect {...S} x="80" y="62" width="20" height="32" rx="9" />
      <path {...S} d="M27 70v16M93 70v16" opacity="0.35" />
      <circle cx="90" cy="98" r="2.6" fill={ACCENT} />
      <path d="M44 78c3-4 3-8 0-12M50 82c5-7 5-15 0-22" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  earbuds: (
    <>
      <path {...S} d="M30 52c0-12 10-20 20-18" opacity="0.35" />
      <circle {...S} cx="44" cy="56" r="13" />
      <path {...S} d="M44 69v20a5 5 0 0 0 10 0V64" />
      <path {...S} d="M90 60c0-12-10-20-20-18" opacity="0.35" />
      <circle {...S} cx="76" cy="64" r="13" />
      <path {...S} d="M76 77v18a5 5 0 0 1-10 0V72" />
      <circle cx="44" cy="56" r="4" fill={ACCENT} />
      <circle cx="76" cy="64" r="4" fill={ACCENT} />
    </>
  ),
  speaker: (
    <>
      <rect {...S} x="34" y="20" width="52" height="82" rx="20" />
      <circle {...S} cx="60" cy="72" r="17" />
      <circle cx="60" cy="72" r="8" fill="none" stroke={ACCENT} strokeWidth="2.5" />
      <circle {...S} cx="60" cy="40" r="5" />
      <path {...S} d="M44 30h4M72 30h4" opacity="0.35" />
      <path d="M98 44c4 6 4 14 0 20M104 38c7 10 7 22 0 32" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  watch: (
    <>
      <path {...S} d="M48 34V18a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v16M48 86v16a4 4 0 0 0 4 4h16a4 4 0 0 0 4-4V86" />
      <rect {...S} x="36" y="32" width="48" height="56" rx="15" />
      <path {...S} d="M84 52h4v10h-4" />
      <path d="M44 62h9l4-10 6 20 4-10h9" fill="none" stroke={ACCENT} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  charger: (
    <>
      <path {...S} d="M50 34V20M70 34V20" />
      <rect {...S} x="34" y="34" width="52" height="60" rx="13" />
      <rect {...S} x="49" y="78" width="22" height="7" rx="3.5" />
      <path d="M63 44l-9 15h8l-4 12 11-17h-8l2-10z" fill={ACCENT} stroke={ACCENT} strokeWidth="1.5" strokeLinejoin="round" />
    </>
  ),
  powerbank: (
    <>
      <rect {...S} x="22" y="34" width="72" height="54" rx="13" />
      <path {...S} d="M94 54h4v14h-4" />
      <rect x="34" y="70" width="8" height="6" rx="2" fill={ACCENT} />
      <rect x="46" y="70" width="8" height="6" rx="2" fill={ACCENT} />
      <rect x="58" y="70" width="8" height="6" rx="2" fill={ACCENT} />
      <rect x="70" y="70" width="8" height="6" rx="2" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.45" />
      <path {...S} d="M34 48h22" opacity="0.35" />
    </>
  ),
};

export function ProductArt({ art, className }: { art: CatalogItem["art"]; className?: string }) {
  return (
    <svg data-art viewBox="0 0 120 120" aria-hidden="true" focusable="false" className={cn("text-fg", className)}>
      {ART[art]}
    </svg>
  );
}
