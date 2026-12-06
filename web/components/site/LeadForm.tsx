"use client";

import Link from "next/link";
import { CircleAlert, CircleCheck, Send } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox, Select, TextField } from "@/components/ui/Field";
import {
  LEAD_HONEYPOT_FIELD,
  leadSchema,
  validateLeadField,
  type LeadField,
  type LeadFormValues,
} from "@/lib/schemas/lead";

export const SELECT_PRODUCT_EVENT = "ex:select-product";

const EMPTY: LeadFormValues = {
  fullName: "",
  phone: "",
  email: "",
  product: "",
  privacyConsent: false,
  marketingConsent: false,
};

const FIELD_ORDER: LeadField[] = ["fullName", "phone", "email", "product", "privacyConsent"];
const FIELD_LABEL: Record<LeadField, string> = {
  fullName: "שם מלא",
  phone: "טלפון נייד",
  email: "אימייל",
  product: "מוצר שמעניין אתכם",
  privacyConsent: "אישור מדיניות הפרטיות",
  marketingConsent: "דיוור",
};
const fieldId = (f: LeadField) => `lead-${f}`;

type Status = "idle" | "submitting" | "success" | "error";
type Errors = Partial<Record<LeadField, string>>;

export function LeadForm({ products }: { products: readonly string[] }) {
  const [values, setValues] = useState<LeadFormValues>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<LeadField, boolean>>>({});
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [serverError, setServerError] = useState<string | null>(null);
  const [summary, setSummary] = useState<LeadField[]>([]);
  const honeypot = useRef<HTMLInputElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);

  // Product tiles on the page can preselect a product.
  useEffect(() => {
    const onSelect = (e: Event) => {
      const name = (e as CustomEvent<string>).detail;
      if (products.includes(name)) {
        setValues((v) => ({ ...v, product: name }));
        setErrors((er) => ({ ...er, product: undefined }));
        setTouched((t) => ({ ...t, product: true }));
      }
    };
    window.addEventListener(SELECT_PRODUCT_EVENT, onSelect);
    return () => window.removeEventListener(SELECT_PRODUCT_EVENT, onSelect);
  }, [products]);

  useEffect(() => {
    if (status === "success") successRef.current?.focus();
  }, [status]);

  function set<K extends LeadField>(field: K, value: LeadFormValues[K]) {
    setValues((v) => ({ ...v, [field]: value }));
    // Live feedback: once a field was touched (or after a submit attempt), re-check on every change.
    if (touched[field] || errors[field]) {
      setErrors((er) => ({ ...er, [field]: validateLeadField(field, value) ?? undefined }));
    }
    if (field === "privacyConsent") {
      setTouched((t) => ({ ...t, privacyConsent: true }));
      setErrors((er) => ({ ...er, privacyConsent: validateLeadField("privacyConsent", value) ?? undefined }));
    }
  }

  function blur(field: LeadField) {
    const value = values[field];
    if (value === "" && !touched[field]) return; // don't scold an untouched empty field on tab-through
    setTouched((t) => ({ ...t, [field]: true }));
    setErrors((er) => ({ ...er, [field]: validateLeadField(field, value) ?? undefined }));
  }

  const isValid = (field: LeadField) => touched[field] && !errors[field] && validateLeadField(field, values[field]) === null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "submitting") return;
    setServerError(null);

    const parsed = leadSchema.safeParse(values);
    if (!parsed.success) {
      const next: Errors = {};
      for (const issue of parsed.error.issues) {
        const f = issue.path[0] as LeadField;
        if (!next[f]) next[f] = issue.message;
      }
      setErrors(next);
      setTouched({ fullName: true, phone: true, email: true, product: true, privacyConsent: true });
      const invalid = FIELD_ORDER.filter((f) => next[f]);
      setSummary(invalid);
      // Focus the error summary so screen readers hear it; it links to each field.
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }

    setSummary([]);
    setStatus("submitting");
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15000);
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, [LEAD_HONEYPOT_FIELD]: honeypot.current?.value ?? "" }),
        signal: controller.signal,
      });
      if (res.ok) {
        setStatus("success");
        return;
      }
      if (res.status === 429) {
        setServerError("נשלחו יותר מדי פניות מהמכשיר הזה. נסו שוב בעוד כמה דקות.");
      } else if (res.status === 400) {
        const data = (await res.json().catch(() => null)) as { error?: string; fieldErrors?: Record<string, string[]> } | null;
        const fe = data?.fieldErrors ?? {};
        const next: Errors = {};
        for (const f of FIELD_ORDER) if (fe[f]?.[0]) next[f] = fe[f]![0];
        setErrors(next);
        setServerError(Object.keys(next).length === 0 && data?.error ? data.error : "חלק מהפרטים לא תקינים. בדקו את השדות המסומנים ונסו שוב.");
      } else {
        setServerError("לא הצלחנו לשלוח את הפרטים בגלל תקלה אצלנו. הפרטים שמילאתם נשמרו בטופס — נסו שוב בעוד רגע.");
      }
      setStatus("error");
      focusError();
    } catch {
      setServerError("החיבור נכשל או לקח יותר מדי זמן. בדקו את החיבור לאינטרנט ונסו שוב — הפרטים שמילאתם נשמרו.");
      setStatus("error");
      focusError();
    } finally {
      window.clearTimeout(timer);
    }
  }

  // The submit button is disabled while sending, so focus would drop to <body>; move it to the error.
  function focusError() {
    requestAnimationFrame(() => errorRef.current?.focus());
  }

  if (status === "success") {
    return (
      <div className="animate-rise rounded-xl border border-line bg-surface p-6 text-center shadow-md sm:p-10" role="status">
        <span aria-hidden="true" className="mx-auto mb-5 grid size-14 animate-pop place-items-center rounded-full bg-success-bg text-success-fg">
          <CircleCheck className="size-7" strokeWidth={1.9} />
        </span>
        <h3 ref={successRef} tabIndex={-1} className="text-2xl font-extrabold outline-none">
          תודה, {values.fullName.trim().split(/\s+/)[0]}! הפרטים התקבלו.
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-fg-2">
          נחזור אליכם לגבי <strong className="font-semibold text-fg">{values.product}</strong> בטלפון או במייל שמסרתם.
        </p>
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => {
            setValues(EMPTY);
            setTouched({});
            setErrors({});
            setStatus("idle");
          }}
        >
          שליחת פנייה נוספת
        </Button>
      </div>
    );
  }

  const submitting = status === "submitting";

  return (
    <form noValidate onSubmit={onSubmit} aria-describedby="lead-form-note" className="rounded-xl border border-line bg-surface p-5 shadow-md sm:p-8">
      <p id="lead-form-note" className="mb-5 text-sm text-fg-muted">
        כל השדות חובה, חוץ מהסכמה לדיוור.
      </p>

      {summary.length > 0 ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="mb-6 animate-rise rounded-md border border-danger-fg/30 bg-danger-bg p-4 text-danger-fg outline-none focus-visible:ring-3 focus-visible:ring-danger-fg/25"
        >
          <p className="flex items-center gap-2 font-bold">
            <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
            {summary.length === 1 ? "יש שדה אחד שצריך לתקן:" : `יש ${summary.length} שדות שצריך לתקן:`}
          </p>
          <ul className="mt-2 list-disc space-y-1 ps-9 text-[0.9375rem]">
            {summary.map((f) => (
              <li key={f}>
                <a href={`#${fieldId(f)}`} className="font-medium underline underline-offset-4">
                  {FIELD_LABEL[f]}
                </a>
                {errors[f] ? ` — ${errors[f]}` : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField
          id={fieldId("fullName")}
          name="fullName"
          label="שם מלא"
          autoComplete="name"
          required
          hideRequiredMark
          value={values.fullName}
          onChange={(e) => set("fullName", e.target.value)}
          onBlur={() => blur("fullName")}
          error={errors.fullName}
          valid={isValid("fullName")}
          className="sm:col-span-2"
        />
        <TextField
          id={fieldId("phone")}
          name="phone"
          type="tel"
          label="טלפון נייד"
          inputMode="tel"
          autoComplete="tel"
          dir="ltr"
          placeholder="050-1234567"
          required
          hideRequiredMark
          value={values.phone}
          onChange={(e) => set("phone", e.target.value)}
          onBlur={() => blur("phone")}
          error={errors.phone}
          valid={isValid("phone")}
          className="[&_input]:text-right"
        />
        <TextField
          id={fieldId("email")}
          name="email"
          type="email"
          label="אימייל"
          inputMode="email"
          autoComplete="email"
          dir="ltr"
          placeholder="name@example.com"
          required
          hideRequiredMark
          value={values.email}
          onChange={(e) => set("email", e.target.value)}
          onBlur={() => blur("email")}
          error={errors.email}
          valid={isValid("email")}
          className="[&_input]:text-right"
        />
        <Select
          id={fieldId("product")}
          name="product"
          label="מוצר שמעניין אתכם"
          required
          hideRequiredMark
          placeholder="בחירת מוצר…"
          options={products}
          value={values.product}
          onChange={(e) => {
            set("product", e.target.value);
            setTouched((t) => ({ ...t, product: true }));
            setErrors((er) => ({ ...er, product: validateLeadField("product", e.target.value) ?? undefined }));
          }}
          onBlur={() => blur("product")}
          error={errors.product}
          valid={isValid("product")}
          className="sm:col-span-2"
        />
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="lead-hp">נא להשאיר ריק</label>
        <input ref={honeypot} id="lead-hp" name={LEAD_HONEYPOT_FIELD} type="text" tabIndex={-1} autoComplete="off" defaultValue="" />
      </div>

      <div className="mt-6 space-y-4 border-t border-line pt-6">
        <Checkbox
          id={fieldId("privacyConsent")}
          name="privacyConsent"
          required
          checked={values.privacyConsent}
          onChange={(e) => set("privacyConsent", e.target.checked)}
          error={errors.privacyConsent}
          label={
            <>
              קראתי ואני מסכים/ה ל
              <Link href="/privacy" target="_blank" rel="noopener" className="font-semibold text-primary underline underline-offset-4 hover:text-primary-hover">
                מדיניות הפרטיות
                <span className="sr-only"> (נפתח בלשונית חדשה)</span>
              </Link>
            </>
          }
        />
        <Checkbox
          id={fieldId("marketingConsent")}
          name="marketingConsent"
          checked={values.marketingConsent}
          onChange={(e) => set("marketingConsent", e.target.checked)}
          label="אני מסכים/ה לקבל עדכונים ומבצעים במייל"
          hint="לא חובה. אפשר להסיר את עצמכם מהדיוור בכל עת."
        />
      </div>

      {serverError ? (
        <div ref={errorRef} tabIndex={-1} role="alert" className="mt-6 flex animate-rise items-start gap-2.5 rounded-md border border-danger-fg/30 bg-danger-bg p-4 text-[0.9375rem] text-danger-fg outline-none focus-visible:ring-3 focus-visible:ring-danger-fg/25">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <p>{serverError}</p>
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="submit"
          size="lg"
          loading={submitting}
          loadingLabel="שולח…"
          icon={<Send aria-hidden="true" className="size-[18px] rtl:-scale-x-100" />}
          className="w-full sm:w-auto"
        >
          שליחת הפרטים
        </Button>
        <p className="text-sm text-fg-muted">המידע משמש רק כדי לחזור אליכם לגבי המוצר.</p>
      </div>
    </form>
  );
}
