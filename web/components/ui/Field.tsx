"use client";

import { CircleAlert, CircleCheck, ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Form fields: always a visible label, optional hint, inline error in text + icon
 * (never color only), aria-invalid + aria-describedby wired automatically.
 * `valid` shows a quiet check once a touched field passes live validation.
 */

type FieldChrome = {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  valid?: boolean;
  required?: boolean;
  /** Hide the "(חובה)" marker — e.g. when a form says "all fields are required". */
  hideRequiredMark?: boolean;
  className?: string;
};

const controlBase =
  "block w-full min-h-12 rounded-md border bg-surface px-3.5 text-base text-fg shadow-xs " +
  "placeholder:text-fg-muted transition-[border-color,box-shadow] duration-150 ease-out " +
  "focus-visible:outline-none focus-visible:ring-3 " +
  "disabled:cursor-not-allowed disabled:bg-surface-2 disabled:text-fg-muted";

function controlState(error?: string | null) {
  return error
    ? "border-danger-fg focus-visible:ring-danger-fg/35"
    : "border-control hover:border-fg-2 focus-visible:border-primary focus-visible:ring-primary/35";
}

function useFieldIds(hint?: ReactNode, error?: string | null) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = `${id}-error`;
  const describedBy = [hintId, error ? errorId : undefined].filter(Boolean).join(" ") || undefined;
  return { id, hintId, errorId, describedBy };
}

function Label({ htmlFor, children, required, hideRequiredMark }: { htmlFor: string; children: ReactNode; required?: boolean; hideRequiredMark?: boolean }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline gap-1.5 text-[0.9375rem] font-semibold text-fg">
      {children}
      {required && !hideRequiredMark ? <span className="text-sm font-normal text-fg-muted">(חובה)</span> : null}
    </label>
  );
}

function Hint({ id, children }: { id?: string; children?: ReactNode }) {
  if (!children || !id) return null;
  return (
    <p id={id} className="mt-1.5 text-sm text-fg-muted">
      {children}
    </p>
  );
}

/** Error slot is always rendered (aria-live) so screen readers hear errors appear while typing. */
export function FieldError({ id, error }: { id: string; error?: string | null }) {
  return (
    <p id={id} aria-live="polite" className="min-h-0 text-sm font-medium text-danger-fg">
      {error ? (
        <span className="mt-1.5 flex animate-rise items-start gap-1.5">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </span>
      ) : null}
    </p>
  );
}

function ValidMark({ show }: { show?: boolean }) {
  if (!show) return null;
  return (
    <CircleCheck
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 end-3.5 my-auto size-5 animate-pop text-success-dot"
    />
  );
}

/* ---------- TextField ---------- */
type TextFieldProps = FieldChrome & Omit<ComponentProps<"input">, "className">;

export function TextField({ label, hint, error, valid, required, hideRequiredMark, className, ...input }: TextFieldProps) {
  const { id, hintId, errorId, describedBy } = useFieldIds(hint, error);
  const inputId = input.id ?? id;
  return (
    <div className={className}>
      <Label htmlFor={inputId} required={required} hideRequiredMark={hideRequiredMark}>
        {label}
      </Label>
      <div className="relative">
        <input
          {...input}
          id={inputId}
          required={required}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(controlBase, controlState(error), valid && !error && "pe-11")}
        />
        <ValidMark show={valid && !error} />
      </div>
      <Hint id={hintId}>{hint}</Hint>
      <FieldError id={errorId} error={error} />
    </div>
  );
}

/* ---------- Textarea ---------- */
type TextareaProps = FieldChrome & Omit<ComponentProps<"textarea">, "className">;

export function Textarea({ label, hint, error, required, hideRequiredMark, className, rows = 4, ...textarea }: TextareaProps) {
  const { id, hintId, errorId, describedBy } = useFieldIds(hint, error);
  const inputId = textarea.id ?? id;
  return (
    <div className={className}>
      <Label htmlFor={inputId} required={required} hideRequiredMark={hideRequiredMark}>
        {label}
      </Label>
      <textarea
        {...textarea}
        id={inputId}
        rows={rows}
        required={required}
        aria-required={required || undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(controlBase, controlState(error), "py-3 leading-relaxed")}
      />
      <Hint id={hintId}>{hint}</Hint>
      <FieldError id={errorId} error={error} />
    </div>
  );
}

/* ---------- Select ---------- */
type SelectProps = FieldChrome &
  Omit<ComponentProps<"select">, "className"> & {
    options: ReadonlyArray<string | { value: string; label: string }>;
    placeholder?: string;
  };

export function Select({ label, hint, error, valid, required, hideRequiredMark, className, options, placeholder, ...select }: SelectProps) {
  const { id, hintId, errorId, describedBy } = useFieldIds(hint, error);
  const inputId = select.id ?? id;
  return (
    <div className={className}>
      <Label htmlFor={inputId} required={required} hideRequiredMark={hideRequiredMark}>
        {label}
      </Label>
      <div className="relative">
        <select
          {...select}
          id={inputId}
          required={required}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(controlBase, controlState(error), "cursor-pointer appearance-none pe-11")}
        >
          {placeholder !== undefined ? (
            <option value="" disabled>
              {placeholder}
            </option>
          ) : null}
          {options.map((o) => {
            const opt = typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            );
          })}
        </select>
        {valid && !error ? (
          <ValidMark show />
        ) : (
          <ChevronDown aria-hidden="true" className="pointer-events-none absolute inset-y-0 end-3.5 my-auto size-5 text-fg-muted" />
        )}
      </div>
      <Hint id={hintId}>{hint}</Hint>
      <FieldError id={errorId} error={error} />
    </div>
  );
}

/* ---------- Checkbox ---------- */
type CheckboxProps = Omit<FieldChrome, "valid" | "hideRequiredMark"> & Omit<ComponentProps<"input">, "className" | "type">;

export function Checkbox({ label, hint, error, required, className, ...input }: CheckboxProps) {
  const { id, hintId, errorId, describedBy } = useFieldIds(hint, error);
  const inputId = input.id ?? id;
  return (
    <div className={className}>
      <div className="flex items-start gap-3">
        {/* 44px hit area around a 22px box */}
        <span className="relative -m-[11px] grid size-11 shrink-0 place-items-center">
          <input
            {...input}
            id={inputId}
            type="checkbox"
            required={required}
            aria-required={required || undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              "peer size-[22px] cursor-pointer appearance-none rounded-[6px] border-2 bg-surface transition-[background-color,border-color] duration-150 ease-out",
              "checked:border-primary checked:bg-primary hover:border-fg-2 checked:hover:border-primary-hover checked:hover:bg-primary-hover",
              error ? "border-danger-fg" : "border-control",
            )}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute size-3.5 scale-50 text-on-primary opacity-0 transition-[transform,opacity] duration-150 ease-out peer-checked:scale-100 peer-checked:opacity-100"
          >
            <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <label htmlFor={inputId} className="cursor-pointer pt-px text-[0.9375rem] leading-relaxed text-fg">
          {label}
          {required ? <span className="text-sm text-fg-muted"> (חובה)</span> : null}
        </label>
      </div>
      <div className="ps-[34px]">
        <Hint id={hintId}>{hint}</Hint>
        <FieldError id={errorId} error={error} />
      </div>
    </div>
  );
}
