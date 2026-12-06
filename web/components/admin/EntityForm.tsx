"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleAlert } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { z } from "zod";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Checkbox, Select, TextField, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import type { AdminTable } from "@/lib/schemas/admin";

export type FieldDef = {
  name: string;
  label: string;
  kind: "text" | "email" | "tel" | "textarea" | "select" | "checkbox" | "number";
  required?: boolean;
  hint?: string;
  placeholder?: string;
  autoComplete?: string;
  options?: ReadonlyArray<{ value: string; label: string }>;
  /** Full width on desktop. */
  wide?: boolean;
  maxLength?: number;
};

export type Values = Record<string, string | boolean>;

type Props = {
  table: AdminTable;
  schema: z.ZodObject<z.ZodRawShape>;
  initial: Values;
  /** Fields may depend on the current values (e.g. orders of the chosen customer). */
  fields: (values: Values) => FieldDef[];
  backHref: string;
  successTitle: string;
  submitLabel: string;
  loadingLabel: string;
  /** Extra read-only block (VAT preview, order total) shown above the buttons. */
  preview?: (values: Values) => ReactNode;
  /** When set, the primary button opens a confirmation dialog first (invoices). */
  confirm?: { title: string; description: string; body: (values: Values) => ReactNode; confirmLabel: string };
};

const fieldId = (table: string, name: string) => `${table}-${name}`;

export function EntityForm({ table, schema, initial, fields, backHref, successTitle, submitLabel, loadingLabel, preview, confirm }: Props) {
  const router = useRouter();
  const { toast } = useToast();
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);

  const defs = fields(values);
  const label = (name: string) => defs.find((f) => f.name === name)?.label ?? name;

  function check(name: string, value: unknown): string | undefined {
    const shape = schema.shape[name] as z.ZodType | undefined;
    if (!shape) return undefined;
    const r = shape.safeParse(value);
    return r.success ? undefined : (r.error.issues[0]?.message ?? "ערך לא תקין");
  }

  function change(name: string, value: string | boolean) {
    setValues((v) => {
      const next = { ...v, [name]: value };
      // A different customer invalidates the chosen order.
      if (name === "customerId" && "orderId" in next) next.orderId = "";
      return next;
    });
    if (touched[name] || errors[name]) setErrors((e) => ({ ...e, [name]: check(name, value) }));
    setServerError(null);
  }

  function blur(name: string) {
    if (values[name] === "" && !touched[name]) return;
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((e) => ({ ...e, [name]: check(name, values[name]) }));
  }

  /** Returns true when valid; otherwise shows the errors and moves focus to the summary. */
  function validate(): boolean {
    const r = schema.safeParse(values);
    if (r.success) {
      setErrors({});
      return true;
    }
    const next: Record<string, string> = {};
    for (const issue of r.error.issues) {
      const k = String(issue.path[0]);
      if (!next[k]) next[k] = issue.message;
    }
    setErrors(next);
    setTouched(Object.fromEntries(defs.map((f) => [f.name, true])));
    requestAnimationFrame(() => summaryRef.current?.focus());
    return false;
  }

  async function send() {
    setPending(true);
    setServerError(null);
    try {
      const res = await fetch("/api/admin/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ table, payload: values }),
        signal: AbortSignal.timeout(30_000),
      });
      if (res.status === 401) {
        router.replace("/login");
        return;
      }
      const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; fieldErrors?: Record<string, string[]> } | null;
      if (res.ok && data?.ok) {
        toast({ tone: "success", title: successTitle });
        router.push(backHref);
        router.refresh();
        return; // stay in the loading state while navigating
      }
      const fe = data?.fieldErrors ?? {};
      const mapped = Object.fromEntries(Object.entries(fe).map(([k, v]) => [k, v[0]]));
      setErrors(mapped);
      setConfirming(false);
      setServerError(
        res.status === 429
          ? "יותר מדי ניסיונות בזמן קצר. נסו שוב בעוד כמה דקות."
          : (data?.error ?? "השמירה נכשלה. הפרטים שמילאתם נשמרו בטופס, נסו שוב."),
      );
      requestAnimationFrame(() => summaryRef.current?.focus());
    } catch {
      setConfirming(false);
      setServerError("החיבור נכשל או לקח יותר מדי זמן. הפרטים שמילאתם נשמרו בטופס, נסו שוב.");
      requestAnimationFrame(() => summaryRef.current?.focus());
    }
    setPending(false);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    if (!validate()) return;
    if (confirm) setConfirming(true);
    else void send();
  }

  const errorList = defs.filter((f) => errors[f.name]);

  return (
    <form noValidate onSubmit={onSubmit} className="max-w-2xl rounded-xl border border-line bg-surface p-5 shadow-sm sm:p-8">
      <div ref={summaryRef} tabIndex={-1} role={errorList.length > 0 || serverError ? "alert" : undefined} className="outline-none">
        {errorList.length > 0 || serverError ? (
          <div className="mb-6 animate-rise rounded-md border border-danger-fg/30 bg-danger-bg p-4 text-danger-fg">
            <p className="flex items-center gap-2 font-bold">
              <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
              {serverError ?? (errorList.length === 1 ? "יש שדה אחד שצריך לתקן:" : `יש ${errorList.length} שדות שצריך לתקן:`)}
            </p>
            {errorList.length > 0 ? (
              <ul className="mt-2 list-disc space-y-1 ps-9 text-[0.9375rem]">
                {errorList.map((f) => (
                  <li key={f.name}>
                    <a href={`#${fieldId(table, f.name)}`} className="font-medium underline underline-offset-4">
                      {label(f.name)}
                    </a>
                    {` — ${errors[f.name]}`}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {defs.map((f) => {
          const id = fieldId(table, f.name);
          const common = { id, name: f.name, label: f.label, hint: f.hint, error: errors[f.name], required: f.required, className: f.wide ? "sm:col-span-2" : undefined };
          const v = values[f.name];
          if (f.kind === "checkbox") {
            return <Checkbox key={f.name} {...common} className="sm:col-span-2" checked={v === true} onChange={(e) => change(f.name, e.target.checked)} />;
          }
          if (f.kind === "select") {
            return (
              <Select
                key={f.name}
                {...common}
                placeholder={f.placeholder ?? "בחירה…"}
                options={f.options ?? []}
                value={String(v)}
                onChange={(e) => {
                  change(f.name, e.target.value);
                  setTouched((t) => ({ ...t, [f.name]: true }));
                }}
                onBlur={() => blur(f.name)}
              />
            );
          }
          if (f.kind === "textarea") {
            return (
              <Textarea key={f.name} {...common} rows={3} maxLength={f.maxLength} value={String(v)} onChange={(e) => change(f.name, e.target.value)} onBlur={() => blur(f.name)} />
            );
          }
          const ltr = f.kind === "email" || f.kind === "tel" || f.kind === "number";
          return (
            <TextField
              key={f.name}
              {...common}
              type={f.kind === "number" ? "text" : f.kind}
              inputMode={f.kind === "number" ? "decimal" : f.kind === "tel" ? "tel" : f.kind === "email" ? "email" : undefined}
              autoComplete={f.autoComplete ?? "off"}
              placeholder={f.placeholder}
              maxLength={f.maxLength}
              dir={ltr ? "ltr" : undefined}
              className={[f.wide ? "sm:col-span-2" : "", ltr ? "[&_input]:text-right" : ""].join(" ").trim() || undefined}
              value={String(v)}
              onChange={(e) => change(f.name, e.target.value)}
              onBlur={() => blur(f.name)}
            />
          );
        })}
      </div>

      {preview ? <div className="mt-6">{preview(values)}</div> : null}

      <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-6 sm:flex-row sm:justify-end">
        <Link href={backHref} data-button className="inline-flex min-h-11 items-center justify-center rounded-md px-5 font-semibold text-fg-2 hover:bg-surface-2 hover:text-fg">
          ביטול וחזרה
        </Link>
        <Button type="submit" size="lg" loading={pending && !confirm} loadingLabel={loadingLabel}>
          {submitLabel}
        </Button>
      </div>

      {confirm ? (
        <Dialog
          open={confirming}
          onClose={() => !pending && setConfirming(false)}
          title={confirm.title}
          description={confirm.description}
          size="sm"
          footer={
            <>
              <Button variant="ghost" disabled={pending} onClick={() => setConfirming(false)}>
                חזרה לעריכה
              </Button>
              <Button loading={pending} loadingLabel={loadingLabel} onClick={() => void send()}>
                {confirm.confirmLabel}
              </Button>
            </>
          }
        >
          {confirm.body(values)}
        </Dialog>
      ) : null}
    </form>
  );
}
