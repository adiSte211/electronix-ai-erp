"use client";

import { useEffect } from "react";
import { ButtonLink } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";

export default function GlobalError({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error("[app error]", error.digest ?? error.message);
  }, [error]);

  return (
    <main id="main" tabIndex={-1} className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-4 py-16 outline-none">
      <ErrorState title="משהו השתבש" description="אירעה תקלה בלתי צפויה. הנתונים שלכם לא נפגעו. אפשר לנסות שוב, או לחזור לדף הבית." onRetry={unstable_retry} />
      <ButtonLink href="/" variant="secondary" className="mt-2">
        לדף הבית
      </ButtonLink>
    </main>
  );
}
