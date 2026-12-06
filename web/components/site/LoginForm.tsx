"use client";

import { CircleAlert, Eye, EyeOff, LogIn } from "lucide-react";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";

/**
 * Admin login UI. Posts JSON to /api/auth/login (route owned by frontend-dev, T4.3).
 * 200 -> /admin · 401 -> wrong credentials · 429 -> temporary lock (reads Retry-After).
 */
export function LoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const userRef = useRef<HTMLInputElement>(null);
  const passRef = useRef<HTMLInputElement>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (pending) return;
    const next = {
      username: username.trim() ? undefined : "נא למלא שם משתמש",
      password: password ? undefined : "נא למלא סיסמה",
    };
    setErrors(next);
    setFormError(null);
    if (next.username) return userRef.current?.focus();
    if (next.password) return passRef.current?.focus();

    setPending(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      if (res.ok) {
        // Hard navigation: fresh page state (Next keeps visited routes alive) and fresh data.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/admin");
        return; // keep the button in its loading state while navigating
      }
      if (res.status === 401) {
        setFormError("שם המשתמש או הסיסמה שגויים. בדקו ונסו שוב.");
        setPassword("");
        passRef.current?.focus();
      } else if (res.status === 429) {
        const retry = Number(res.headers.get("Retry-After"));
        const minutes = Number.isFinite(retry) && retry > 0 ? Math.ceil(retry / 60) : null;
        setFormError(
          minutes
            ? `יותר מדי ניסיונות כניסה. הכניסה נחסמה זמנית — נסו שוב בעוד ${minutes === 1 ? "דקה" : `${minutes} דקות`}.`
            : "יותר מדי ניסיונות כניסה. הכניסה נחסמה זמנית — נסו שוב בעוד כמה דקות.",
        );
      } else {
        setFormError("משהו השתבש בצד שלנו. נסו שוב בעוד רגע.");
      }
    } catch {
      setFormError("אין חיבור לשרת. בדקו את החיבור לאינטרנט ונסו שוב.");
    }
    setPending(false);
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-5">
      <div>
        {formError ? (
          <div role="alert" className="flex animate-rise items-start gap-2.5 rounded-md border border-danger-fg/30 bg-danger-bg p-4 text-[0.9375rem] text-danger-fg">
            <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
            <p>{formError}</p>
          </div>
        ) : null}
      </div>

      <TextField
        ref={userRef}
        name="username"
        label="שם משתמש"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        dir="ltr"
        className="[&_input]:text-right"
        required
        hideRequiredMark
        value={username}
        onChange={(e) => {
          setUsername(e.target.value);
          if (errors.username) setErrors((er) => ({ ...er, username: undefined }));
        }}
        error={errors.username}
      />

      <div className="relative">
        <TextField
          ref={passRef}
          name="password"
          label="סיסמה"
          type={showPassword ? "text" : "password"}
          autoComplete="current-password"
          dir="ltr"
          className="[&_input]:pe-12 [&_input]:text-right"
          required
          hideRequiredMark
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((er) => ({ ...er, password: undefined }));
          }}
          error={errors.password}
        />
        <button
          type="button"
          onClick={() => setShowPassword((s) => !s)}
          aria-pressed={showPassword}
          className="absolute end-0.5 top-[2.05rem] grid size-11 place-items-center rounded-md text-fg-muted hover:text-fg"
        >
          {showPassword ? <EyeOff aria-hidden="true" className="size-5" /> : <Eye aria-hidden="true" className="size-5" />}
          <span className="sr-only">הצגת הסיסמה</span>
        </button>
      </div>

      <Button type="submit" size="lg" className="w-full" loading={pending} loadingLabel="מתחבר…" icon={<LogIn aria-hidden="true" className="size-[18px] rtl:-scale-x-100" />}>
        כניסה
      </Button>
    </form>
  );
}
