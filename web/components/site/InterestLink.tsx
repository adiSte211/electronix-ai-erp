"use client";

import { ArrowLeft } from "lucide-react";
import { SELECT_PRODUCT_EVENT } from "./LeadForm";

/**
 * "I'm interested" link on a product tile: jumps to the lead form (works without JS)
 * and, with JS, preselects the product and moves focus to the name field.
 */
export function InterestLink({ product, label }: { product: string; label: string }) {
  return (
    <a
      href="#lead"
      onClick={() => {
        window.dispatchEvent(new CustomEvent(SELECT_PRODUCT_EVENT, { detail: product }));
        window.setTimeout(() => document.getElementById("lead-fullName")?.focus({ preventScroll: true }), 350);
      }}
      className="group/link relative inline-flex min-h-11 items-center gap-1.5 text-[0.9375rem] font-semibold text-primary after:absolute after:inset-0 after:content-[''] hover:text-primary-hover"
    >
      <span className="underline decoration-primary/30 underline-offset-4 transition-colors duration-150 group-hover/link:decoration-primary">
        {label}
      </span>
      <span className="sr-only"> — {product}</span>
      <ArrowLeft aria-hidden="true" className="size-4 transition-transform duration-200 ease-out group-hover/link:-translate-x-0.5 ltr:rotate-180" />
    </a>
  );
}
