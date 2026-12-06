# Electronix design system — "Spec sheet"

**Concept:** the calm precision of an electronics spec sheet. Modern Minimal + Bento: clean white tiles on a cool canvas, 1px hairlines, low soft shadows, strong Hebrew type hierarchy, tabular numbers, and one electric-blue "signal" accent used sparingly (like an LED on a device). No gradients, no emoji, no stock photos.

- Audience: Israeli consumers (landing page) and one business owner who reads data all day (admin). Tone: plain, direct Hebrew, plural "אתם" on the public site.
- Language: Hebrew only, `lang="he" dir="rtl"`, logical CSS properties only (`ms-/me-/ps-/pe-/start-/end-`, `inset-inline-*`).
- Formats: dates `dd/mm/yyyy` (`lib/format.ts → formatDate`), money `₪` incl. grouping (`formatILS`), phone `050-1234567` (`lib/phone.ts`).

Source of truth for every value: `app/globals.css` (`@theme`). **Components use semantic tokens only** (`bg-surface`, `text-fg`, `border-line`, `bg-primary`, `text-on-primary`, `bg-ink`…). The accessibility toolbar's high-contrast mode remaps the semantic tokens, so a hard-coded hex breaks it.

Living styleguide (dev only, 404 in production): **`/design`** — admin shell, dashboard bento, table screen (table → cards on mobile), every component and state.

---

## 1. Color

### Brand
| Token | Hex | Use |
|---|---|---|
| `primary` | `#2F5BEA` | Primary buttons, links, focus ring, accents |
| `primary-hover` | `#2449C9` | Hover |
| `primary-active` | `#1D3BA3` | Pressed |
| `primary-soft` / `primary-soft-2` | `#EDF2FF` / `#DCE5FD` | Selected / soft tiles |
| `primary-soft-fg` | `#2449C9` | Text on soft blue |
| `ink` / `ink-2` | `#0E1A2B` / `#1B2A40` | Sidebar, highlight tile, a11y button |
| `on-ink` / `on-ink-muted` | `#FFFFFF` / `#B8C3D6` | Text on ink |
| `focus-on-ink` | `#7FA0FF` | Focus ring + active marker on ink |

### Neutrals
| Token | Hex | Use |
|---|---|---|
| `canvas` | `#F5F7FA` | Page background |
| `surface` | `#FFFFFF` | Tiles, cards, inputs |
| `surface-2` | `#EEF1F5` | Subtle fills, table header, skeletons |
| `fg` | `#0E1A2B` | Headings, body |
| `fg-2` | `#3A4A61` | Secondary text |
| `fg-muted` | `#55637A` | Hints, meta (smallest allowed text color) |
| `line` / `line-strong` | `#E3E7EE` / `#D5DBE5` | Decorative hairlines (not for controls) |
| `control` | `#8792A6` | Input/checkbox borders (3:1 rule) |

### Status (always label text + color + dot, never color alone)
| Tone | fg | bg | dot |
|---|---|---|---|
| success | `#0B6B45` | `#E6F5EE` | `#15803D` |
| warning | `#8A4B00` | `#FDF1DC` | `#C26A00` |
| danger | `#B3261E` | `#FDECEA` | `#B3261E` |
| info | `#0A5F7D` | `#E3F3F8` | `#0E7490` |
| neutral | `#475467` | `#EEF1F5` | `#8792A6` |

Hebrew vocabularies → tone (`components/ui/StatusBadge.tsx → STATUS_TONES`):
- **lead:** חדש=info · נשלח מייל=warning · ענה=success · לא רלוונטי=neutral
- **invoice:** בתור הפקה=warning (use `pulse`) · הופק=info · שולם=success · שגיאה=danger
- **order:** חדשה=info · בטיפול=warning · נשלחה=info · הושלמה=success · בוטלה=neutral
- **task:** פתוחה=info · בביצוע=warning · הושלמה=success
- **priority:** נמוכה=neutral · רגילה=info · גבוהה=danger
- **stock:** במלאי=success · אזל מהמלאי=neutral

### Contrast table (WCAG 2.2 AA; computed)
| Foreground | Background | Ratio | Need | Pass |
|---|---|---|---|---|
| white | primary `#2F5BEA` | 5.52 | 4.5 | ✓ |
| white | primary-hover `#2449C9` | 7.31 | 4.5 | ✓ |
| white | primary-active `#1D3BA3` | 9.52 | 4.5 | ✓ |
| primary `#2F5BEA` | white | 5.52 | 4.5 | ✓ |
| primary `#2F5BEA` | canvas `#F5F7FA` | 5.14 | 4.5 | ✓ |
| primary-soft-fg `#2449C9` | primary-soft `#EDF2FF` | 6.53 | 4.5 | ✓ |
| fg `#0E1A2B` | white / canvas | 17.48 / 16.29 | 4.5 | ✓ |
| fg-2 `#3A4A61` | white | 9.01 | 4.5 | ✓ |
| fg-muted `#55637A` | white / canvas | 6.08 / 5.67 | 4.5 | ✓ |
| white | ink `#0E1A2B` | 17.48 | 4.5 | ✓ |
| on-ink-muted `#B8C3D6` | ink | 9.84 | 4.5 | ✓ |
| focus-on-ink `#7FA0FF` | ink | 6.97 | 3 | ✓ |
| control border `#8792A6` | white | 3.14 | 3 (UI) | ✓ |
| success fg | success bg | 5.83 | 4.5 | ✓ |
| warning fg | warning bg | 6.09 | 4.5 | ✓ |
| danger fg | danger bg | 5.72 | 4.5 | ✓ |
| info fg | info bg | 6.26 | 4.5 | ✓ |
| neutral fg | neutral bg | 6.79 | 4.5 | ✓ |
| danger `#B3261E` | white (inline errors) | 6.54 | 4.5 | ✓ |
| white | danger (danger button) | 6.54 | 4.5 | ✓ |
| High contrast: white / `#FFE600` | black | 21 / 16.57 | 4.5 | ✓ |

Hairlines (`line`, 1.24:1) are decorative only; anything that identifies a control uses `control` or stronger.

## 2. Typography
- **Heebo** (variable, Hebrew + Latin) via `next/font/google` — self-hosted at build, `display: swap`, CSS var `--font-heebo`. Fallback: Arial Hebrew, Arial.
- Mono (IDs like `PRD-001`, step numbers): system mono stack `font-mono`, always `dir="ltr"`.
- Numbers in data: `tabular` utility (tabular-nums).

| Role | Size / weight | Class |
|---|---|---|
| Display (hero h1) | clamp(40→76px) / 800 / -0.02em / 1.04 | `text-display` |
| Page title (h1, admin) | 28→32px / 800 | `text-[1.75rem] sm:text-[2rem] font-extrabold` |
| Section (h2) | 30→36px / 800 | `text-3xl sm:text-4xl font-extrabold` |
| Tile title | 16–24px / 700 | `text-base … text-2xl font-bold` |
| Body | 16px / 400 / 1.6 | default (never below 16px for body on mobile) |
| Small / meta | 14–15px | `text-sm`, `text-[0.9375rem]` |
| Label micro | 12px / 600 | `text-2xs` (meta only, never body copy) |
| Stat value | 32→36px / 800 | inside `StatCard` |

## 3. Space, radius, elevation
- Spacing: Tailwind 4px scale. Tile padding 20/24px; grid gaps 16px (20px ≥1024). Page gutters 16 / 24 / 32px. Section rhythm 64px mobile / 96px desktop.
- Radius: `sm` 8 · `md` 12 (buttons, inputs) · `lg` 16 (cards) · `xl` 24 (bento tiles, dialogs).
- Shadows (low, cool): `xs` buttons/inputs · `sm` tiles · `md` raised forms · `lg` overlays, toasts, toolbar.
- Max content width 80rem (site), 90rem (admin).

## 4. Motion
- **Only `transform` and `opacity` animate**, ease-out `cubic-bezier(0.22,1,0.36,1)`, 150–250ms. Color changes on hover are instant.
- `animate-rise` (6px up + fade, 220ms) for entering content, errors, toasts · `animate-pop` (scale .96→1) for dialogs/panels/checks · tile hover: `-translate-y-1` + a shadow layer fading in via `before:` opacity.
- `prefers-reduced-motion: reduce` **and** the toolbar's "עצירת אנימציות" (`html.a11y-no-motion`) collapse all animations/transitions; spinners/pulses use `motion-safe:` only.

## 5. Components (`components/ui`, `components/admin`, `components/site`)
| Component | States / notes |
|---|---|
| `Button`, `ButtonLink`, `buttonClasses()` | primary · secondary · ghost · danger; sizes sm/md/lg (all ≥44px high); hover, active (1px press + .98 scale), focus ring, disabled (55% opacity), `loading` + `loadingLabel` ("שולח…") disables and sets `aria-busy` |
| `TextField`, `Textarea`, `Select`, `Checkbox` (`Field.tsx`) | visible label, "(חובה)" marker, hint, inline error with icon + text, `aria-invalid`, `aria-describedby` (hint + error), error slot is `aria-live`; `valid` shows a check once a touched field passes; focus = blue border + ring (red on error); disabled. Checkbox box 22px inside a 44px hit area. LTR inputs (phone, email, username): `dir="ltr"` + `className="[&_input]:text-right"` |
| `StatusBadge` | `kind` + Hebrew `status` → tone; `pulse` for in-progress |
| `DataTable` | `<table>` with caption + `scope` ≥768px; labelled cards below 768px; `ltr`, `numeric`, `primary`, `hideOnMobile` column flags; `empty` slot |
| `BentoGrid`, `BentoTile` | 1 → 2 → 4 columns; `cols` 1–4, `rows` 1–2 (desktop only); tones surface / soft / ink (one ink tile per screen) |
| `StatCard` | label, value, detail, icon, `loading` skeleton (announced), `alert` |
| `Skeleton`, `SkeletonGroup`, `TableSkeleton` | `role="status"` + `aria-busy`, pulse only when motion is allowed |
| `EmptyState`, `ErrorState` | title + explanation + one next step; ErrorState has "נסו שוב" with loading |
| `Dialog` | native `<dialog>` modal: focus trap, Esc, backdrop click, focus returns to opener; primary action last |
| `ToastProvider` / `useToast()` | polite region (success/info) + assertive region (errors), 6s (errors 9s), pauses on hover/focus, close button |
| `ChatPanel` | `role="log"`, example questions, "הסוכן מקליד…", error bubble with "נסו שוב", 500-char counter, Enter/Shift+Enter; `send(message) => Promise<string>` prop |
| `AdminShell`, `AdminPageHeader` | navy sidebar at the right ≥1024px; top bar + drawer (`<dialog>`) below; `aria-current="page"`; "יציאה" always visible |

## 6. Global chrome
- **Skip link** "דלג לתוכן הראשי" → `#main` (every layout renders `<main id="main" tabIndex={-1}>`).
- **Preloader** (`Preloader.tsx` + `.ex-preloader`): CSS only, three rising signal bars + progress line, `role="status"` `aria-busy`, gone by ~1.1s even without JS, once per browser session (`ex-seen` class from the head bootstrap), not rendered under reduced motion / stop-animations.
- **Accessibility toolbar** (`A11yToolbar.tsx`): ink button bottom-right (inline-start), 52px; non-modal panel: text size 100/115/130/150 (radio group), high contrast, highlight links, readable font (Arial stack), stop animations, reset, link to `/accessibility`; `aria-pressed` toggles, live announcements, focus moves into the panel, Esc / outside click close, **Alt+A** toggles. Prefs in `localStorage` (`ex_a11y_prefs_v1`), applied as `html.a11y-*` classes, including before first paint (inline bootstrap in `<head>`). A blue dot on the button shows that something is active.
- **Cookie notice** (`CookieBar.tsx`): first visit, bottom-left card on desktop / bottom sheet on mobile (the a11y button rises above it via `--ex-cookie-h`); focus moves in (after the preloader); "הבנתי" + privacy link; Esc closes; remembered in `localStorage` (`ex_cookie_notice_v1`); footer "הגדרות עוגיות" reopens it (`openCookieSettings()`). Notice-only because the site has only essential storage — switch to equal accept/decline if a non-essential tool is ever added.
- Footer: הצהרת נגישות · מדיניות פרטיות · הגדרות עוגיות · כניסת מנהל, with bottom padding so the floating button never sits on the last links.

## 7. Illustration
`ProductArt.tsx`: six line drawings (2.5 stroke, ink + one blue accent), decorative (`aria-hidden`). Replace with real photos only with Hebrew `alt` written after the photos exist.

## 8. Responsive
Mobile first; verified at 375, 768, 1024, 1440 (no horizontal scroll). Product tiles become horizontal rows on phones; tables become cards below 768px; sidebar becomes a drawer below 1024px.
