import type { Metadata } from "next";
import Link from "next/link";
import { MailX, MessageCircle, ShieldCheck, UserRoundCheck } from "lucide-react";
import { BUSINESS } from "@/lib/business";
import { ButtonLink } from "@/components/ui/Button";
import { ProductArt } from "@/components/site/ProductArt";
import { InterestLink } from "@/components/site/InterestLink";
import { LeadForm } from "@/components/site/LeadForm";
import { getLeadProductOptions } from "@/lib/server/n8n";
import { LANDING_PRODUCTS, type CatalogItem } from "@/lib/catalog";
import { formatILS } from "@/lib/format";
import { cn } from "@/lib/cn";

const byId = (id: string) => LANDING_PRODUCTS.find((p) => p.id === id)!;

/* ---------------------------------------------------------------- Hero visual */
function HeroBento() {
  const hp = byId("PRD-001");
  return (
    <div aria-hidden="true" className="relative">
      <div className="bg-dots absolute -inset-3 rounded-[2rem] sm:-inset-6 [mask-image:radial-gradient(70%_70%_at_50%_45%,#000_40%,transparent_100%)]" />
      <div className="relative grid grid-cols-6 gap-3 sm:gap-4">
        {/* Large: headphones */}
        <div className="col-span-4 row-span-2 flex flex-col justify-between rounded-xl border border-line bg-surface p-5 shadow-md sm:p-6">
          <div className="flex items-center justify-between text-2xs font-semibold text-fg-muted">
            <span>{hp.category}</span>
            <span dir="ltr" className="font-mono">{hp.id}</span>
          </div>
          <ProductArt art="headphones" className="mx-auto my-2 w-[78%] max-w-[15rem]" />
          <div>
            <p className="text-[0.95rem] font-bold leading-snug sm:text-base">{hp.name}</p>
            <p className="mt-1 flex items-baseline justify-between gap-2">
              <span className="text-sm text-fg-muted">{hp.spec}</span>
              <span className="tabular text-lg font-extrabold">{formatILS(hp.price)}</span>
            </p>
          </div>
        </div>
        {/* Ink: watch */}
        <div className="on-ink col-span-2 flex flex-col justify-between rounded-xl bg-ink p-4 text-on-ink shadow-md">
          <span className="flex items-center gap-1.5 text-2xs font-semibold text-on-ink-muted">
            <span className="size-1.5 rounded-full bg-success-dot motion-safe:animate-pulse" />
            דופק
          </span>
          <ProductArt art="watch" className="mx-auto w-[82%] text-on-ink" />
        </div>
        {/* Soft: speaker */}
        <div className="col-span-2 flex flex-col justify-between rounded-xl border border-primary-soft-2 bg-primary-soft p-4">
          <span className="text-2xs font-semibold text-primary-soft-fg">עמיד במים</span>
          <ProductArt art="speaker" className="mx-auto w-[82%]" />
        </div>
        {/* Wide: power */}
        <div className="col-span-6 hidden items-center gap-4 rounded-xl border border-line bg-surface p-4 shadow-sm sm:flex">
          <ProductArt art="charger" className="size-16 shrink-0" />
          <ProductArt art="powerbank" className="size-16 shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">מטענים וסוללות</p>
            <p className="text-2xs text-fg-muted">USB-C · 65W · 20,000mAh</p>
          </div>
          <span className="tabular text-sm font-semibold text-fg-2">
            החל מ-{formatILS(149)}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Product tile */
function ProductTile({ item, size = "sm", className }: { item: CatalogItem; size?: "lg" | "wide" | "sm"; className?: string }) {
  return (
    <li
      className={cn(
        "group relative flex min-w-0 rounded-xl border border-line bg-surface p-5 sm:p-6",
        // Hover lift: transform + an opacity-faded shadow layer only.
        "transition-transform duration-200 ease-out hover:-translate-y-1 focus-within:-translate-y-1",
        "before:pointer-events-none before:absolute before:inset-0 before:rounded-xl before:opacity-0 before:shadow-lg before:transition-opacity before:duration-200 before:content-[''] hover:before:opacity-100 focus-within:before:opacity-100",
        size === "lg" && "flex-col md:col-span-2 lg:row-span-2",
        size === "wide" && "flex-row items-start gap-4 sm:items-center sm:gap-6 md:col-span-2",
        size === "sm" && "flex-row items-start gap-4 sm:flex-col sm:gap-0",
        className,
      )}
    >
      <div
        className={cn(
          "relative grid place-items-center rounded-lg bg-canvas",
          size === "lg" && "aspect-[16/10] w-full sm:aspect-[4/3] lg:aspect-auto lg:flex-1",
          size === "wide" && "aspect-square w-28 shrink-0 sm:w-40",
          size === "sm" && "aspect-square w-28 shrink-0 sm:aspect-[4/3] sm:w-full",
        )}
      >
        <ProductArt
          art={item.art}
          className={cn(
            "transition-transform duration-250 ease-out group-hover:scale-[1.04]",
            size === "lg" ? "w-2/5 max-w-[14rem] sm:w-1/2" : "w-3/4 max-w-[8.5rem] sm:w-1/2",
          )}
        />
        <span dir="ltr" className={cn("absolute end-3 top-3 font-mono text-2xs text-fg-muted", size !== "lg" && "hidden sm:block")}>
          {item.id}
        </span>
      </div>
      <div className={cn("flex min-w-0 flex-1 flex-col", size === "lg" ? "mt-5" : size === "sm" ? "sm:mt-5" : "")}>
        <p className="text-sm font-medium text-fg-muted">{item.category}</p>
        <h3 className={cn("mt-1 font-bold leading-snug", size === "lg" ? "text-xl sm:text-2xl" : "text-lg")}>{item.name}</h3>
        <p className="mt-1 text-[0.9375rem] text-fg-2">{item.spec}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="leading-tight">
            <span className="tabular block text-xl font-extrabold">{formatILS(item.price)}</span>
            <span className="text-2xs text-fg-muted">כולל מע״מ</span>
          </p>
          <InterestLink product={item.name} label="מעניין אותי" />
        </div>
      </div>
    </li>
  );
}

const STEPS = [
  { n: "01", title: "בוחרים מוצר", text: "עוברים על המבחר ובוחרים את המוצר שמעניין אתכם. לא מצאתם? בחרו ״אחר״." },
  { n: "02", title: "משאירים פרטים", text: "שם, טלפון נייד ומייל. בלי הרשמה ובלי סיסמאות." },
  { n: "03", title: "חוזרים אליכם", text: "חוזרים אליכם עם המידע על המוצר שבחרתם, בטלפון או במייל." },
];

export const metadata: Metadata = {
  title: { absolute: "אלקטרוניקס | אוזניות אלחוטיות, שעונים חכמים ומטענים מהירים" },
  description: "חנות אביזרי אלקטרוניקה אונליין: אוזניות אלחוטיות, רמקולי בלוטות', שעונים חכמים, מטענים מהירים וסוללות ניידות. השאירו פרטים ונחזור אליכם.",
  alternates: { canonical: "/" },
  openGraph: { title: "אלקטרוניקס | חנות אביזרי אלקטרוניקה אונליין", description: "אוזניות, רמקולים, שעונים חכמים ומטענים. השאירו פרטים ונחזור אליכם.", url: "/", locale: "he_IL", type: "website", images: [{ url: "/og.png", width: 1200, height: 630, alt: "אלקטרוניקס, חנות אביזרי אלקטרוניקה אונליין" }] },
};

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3300";

/** Placeholder business details (fictitious), to be replaced by the owner. */
const STORE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "ElectronicsStore",
  name: 'אלקטרוניקס בע"מ',
  url: siteUrl,
  telephone: "+972-3-7654321",
  address: { "@type": "PostalAddress", streetAddress: "רחוב הברזל 24", addressLocality: "תל אביב-יפו", addressCountry: "IL" },
  priceRange: "₪₪",
};

export default async function HomePage() {
  const productOptions = await getLeadProductOptions();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(STORE_JSON_LD).replace(/</g, "\\u003c") }} />
      {/* ============================== Hero */}
      <section aria-labelledby="hero-title" className="relative overflow-x-clip">
        <div className="mx-auto grid max-w-[80rem] items-center gap-12 px-4 pb-16 pt-10 sm:px-6 sm:pt-14 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="animate-rise">
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-fg-2 shadow-xs">
              <span aria-hidden="true" className="size-2 rounded-full bg-success-dot" />
              חנות אביזרי אלקטרוניקה אונליין
            </p>
            <h1 id="hero-title" className="mt-6 text-display">
              הגאדג׳טים הנכונים.
              <br />
              <span className="text-primary">בלי הרעש.</span>
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-fg-2 sm:text-xl">
              אוזניות, רמקולים, שעונים חכמים ומטענים לבית, לעבודה ולדרך. ספרו לנו מה מעניין אתכם ונחזור אליכם עם כל הפרטים.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="#lead" size="lg">
                השארת פרטים
              </ButtonLink>
              <ButtonLink href="#products" size="lg" variant="secondary">
                למוצרים
              </ButtonLink>
            </div>
            <dl className="mt-10 grid max-w-md grid-cols-3 gap-4 border-t border-line pt-5">
              {[
                ["קטגוריות", "6"],
                ["מחירים", "כולל מע״מ"],
                ["שירות", "בעברית"],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-2xs font-semibold text-fg-muted">{k}</dt>
                  <dd className="mt-1 font-bold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <HeroBento />
        </div>
      </section>

      {/* ============================== Products */}
      <section id="products" aria-labelledby="products-title" className="border-t border-line bg-surface/60 py-16 sm:py-24">
        <div className="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">המבחר</p>
              <h2 id="products-title" className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                מה יש על המדף
              </h2>
            </div>
            <p className="max-w-md text-fg-2">בחרו מוצר ונחזור אליכם עם כל הפרטים. המחירים כוללים מע״מ.</p>
          </div>

          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            <ProductTile item={byId("PRD-001")} size="lg" />
            <ProductTile item={byId("PRD-004")} />
            <ProductTile item={byId("PRD-003")} />
            <ProductTile item={byId("PRD-002")} size="wide" />
            <ProductTile item={byId("PRD-005")} />
            <ProductTile item={byId("PRD-006")} />
            <li className="on-ink flex flex-col justify-between rounded-xl bg-ink p-6 text-on-ink sm:col-span-2 sm:p-8">
              <div>
                <p className="text-sm font-semibold text-on-ink-muted">לא מצאתם?</p>
                <h3 className="mt-1 text-2xl font-extrabold text-on-ink">מחפשים משהו אחר?</h3>
                <p className="mt-2 max-w-sm text-on-ink-muted">
                  יש לנו גם אביזרי מחשב ומוצרים לבית חכם. בחרו ״אחר״ בטופס וספרו לנו מה אתם מחפשים.
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href="#lead"
                  data-button
                  className="inline-flex min-h-11 items-center rounded-md bg-surface px-5 font-semibold text-fg transition-transform duration-150 ease-out hover:-translate-y-0.5 active:translate-y-0"
                >
                  לטופס הפנייה
                </Link>
              </div>
            </li>
          </ul>
        </div>
      </section>

      {/* ============================== How it works */}
      <section id="how" aria-labelledby="how-title" className="py-16 sm:py-24">
        <div className="mx-auto max-w-[80rem] px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold text-primary">התהליך</p>
          <h2 id="how-title" className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
            איך זה עובד
          </h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-0 md:divide-x md:divide-line md:rounded-xl md:border md:border-line md:bg-surface">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-xl border border-line bg-surface p-6 md:rounded-none md:border-0 md:p-8">
                <span aria-hidden="true" dir="ltr" className="font-mono text-sm font-semibold text-primary">
                  {s.n}
                </span>
                <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
                <p className="mt-2 text-fg-2">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ============================== Lead form */}
      <section id="lead" aria-labelledby="lead-title" className="border-t border-line bg-surface/60 py-16 sm:py-24">
        <div className="mx-auto grid max-w-[80rem] gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16 lg:px-8">
          <div className="lg:pt-4">
            <p className="text-sm font-semibold text-primary">השארת פרטים</p>
            <h2 id="lead-title" className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
              רוצים לשמוע עוד?
            </h2>
            <p className="mt-4 max-w-md text-lg text-fg-2">השאירו פרטים, בחרו מוצר ונחזור אליכם.</p>
            <ul className="mt-8 space-y-5">
              {[
                { icon: UserRoundCheck, title: "פנייה אישית", text: "חוזרים אליכם לגבי המוצר שבחרתם." },
                { icon: ShieldCheck, title: "רק מה שצריך", text: "שם, טלפון ומייל, כדי שנוכל לחזור אליכם." },
                { icon: MailX, title: "בלי דיוור בלי הסכמה", text: "עדכונים במייל נשלחים רק אם סימנתם שאתם מעוניינים." },
              ].map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-3.5">
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-md bg-primary-soft text-primary-soft-fg">
                    <Icon className="size-5" strokeWidth={1.75} />
                  </span>
                  <span>
                    <span className="block font-bold">{title}</span>
                    <span className="text-fg-2">{text}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-lg border border-line bg-surface p-5">
              <p className="font-bold">יש לכם שאלה כבר עכשיו?</p>
              <p className="mt-1 text-fg-2">הנציג הדיגיטלי שלנו בטלגרם עונה מיד על משלוחים, החזרות, אחריות ומוצרים, בכל שעה.</p>
              <a
                href={BUSINESS.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md border border-line-strong bg-surface px-4 font-semibold text-fg transition-[background-color,border-color,transform] duration-150 ease-out hover:border-primary hover:text-primary active:scale-[0.98]"
              >
                <MessageCircle aria-hidden="true" className="size-5" strokeWidth={1.75} />
                שאלו את הנציג בטלגרם
                <span className="sr-only">(נפתח בטלגרם, בלשונית חדשה)</span>
              </a>
            </div>
            <p className="mt-8 text-sm text-fg-muted">
              פרטים על השימוש במידע ב
              <Link href="/privacy" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
                מדיניות הפרטיות
              </Link>
              .
            </p>
          </div>
          <LeadForm products={productOptions} />
        </div>
      </section>
    </>
  );
}
