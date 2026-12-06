import type { Metadata } from "next";
import { LockKeyhole } from "lucide-react";
import { LoginForm } from "@/components/site/LoginForm";

export const metadata: Metadata = {
  title: "כניסת מנהל",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <div className="w-full max-w-[26rem] animate-rise">
      <div className="rounded-xl border border-line bg-surface p-6 shadow-md sm:p-8">
        <span aria-hidden="true" className="mb-5 grid size-11 place-items-center rounded-md bg-ink text-on-ink">
          <LockKeyhole className="size-5" strokeWidth={1.9} />
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight">כניסת מנהל</h1>
        <p className="mt-1.5 text-fg-muted">ממשק הניהול של אלקטרוניקס. הכניסה למנהל האתר בלבד.</p>
        <div className="mt-7">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
