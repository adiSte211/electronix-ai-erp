"use client";

import { ArrowUp, RotateCw, Sparkle } from "lucide-react";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

export type ChatMessage = { id: string; role: "user" | "assistant"; text: string; error?: boolean };

type ChatPanelProps = {
  /**
   * Sends the question and resolves with the assistant's Hebrew reply.
   * Throw an Error with a Hebrew message to show an error bubble with "נסו שוב".
   */
  send: (message: string) => Promise<string>;
  title?: string;
  suggestions?: string[];
  maxLength?: number;
  /** "tile" = fixed height inside a bento tile; "full" = fills the /admin/assistant screen. */
  variant?: "tile" | "full";
  className?: string;
};

const DEFAULT_SUGGESTIONS = ["מה ההכנסות החודש?", "כמה חשבוניות עוד לא שולמו?", "מה סך ההכנסות עד היום?"];

export function ChatPanel({
  send,
  title = "העוזר החכם",
  suggestions = DEFAULT_SUGGESTIONS,
  maxLength = 500,
  variant = "tile",
  className,
}: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [lastQuestion, setLastQuestion] = useState<string | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const inputId = useId();
  const counterId = useId();

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, pending]);

  async function ask(question: string) {
    const text = question.trim();
    if (!text || pending) return;
    setLastQuestion(text);
    setMessages((m) => [...m.filter((x) => !x.error), { id: crypto.randomUUID(), role: "user", text }]);
    setDraft("");
    setPending(true);
    try {
      const reply = await send(text);
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: "assistant", text: reply }]);
    } catch (err) {
      const msg = err instanceof Error && err.message ? err.message : "לא התקבלה תשובה מהעוזר. נסו שוב בעוד רגע.";
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: "assistant", text: msg, error: true }]);
    } finally {
      setPending(false);
      inputRef.current?.focus();
    }
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void ask(draft);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void ask(draft);
    }
  }

  const remaining = maxLength - draft.length;

  return (
    <div className={cn("flex min-h-0 flex-col", variant === "tile" ? "h-[26rem]" : "h-[calc(100dvh-19rem)] min-h-[20rem] lg:h-[calc(100dvh-14rem)] lg:min-h-[24rem]", className)}>
      <div
        ref={logRef}
        role="log"
        aria-live="polite"
        aria-label={`שיחה עם ${title}`}
        className="flex-1 space-y-3 overflow-y-auto overscroll-contain rounded-md border border-line bg-canvas p-3 sm:p-4"
      >
        {messages.length === 0 && !pending ? (
          <div className="flex h-full flex-col items-center justify-center px-2 text-center">
            <span aria-hidden="true" className="mb-3 grid size-11 place-items-center rounded-md bg-primary-soft text-primary-soft-fg">
              <Sparkle className="size-5" strokeWidth={1.75} />
            </span>
            <p className="font-semibold">שאלו על המספרים של העסק</p>
            <p className="mt-1 max-w-xs text-sm text-fg-muted">העוזר עונה בעברית על בסיס החשבוניות במערכת. אפשר להתחיל משאלה לדוגמה:</p>
            <ul className="mt-4 flex flex-wrap justify-center gap-2">
              {suggestions.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => void ask(s)}
                    className="min-h-11 rounded-full border border-line-strong bg-surface px-4 text-sm font-medium text-fg-2 transition-[background-color,border-color,transform] duration-150 ease-out hover:border-primary hover:text-primary active:scale-[0.98]"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={cn("flex animate-rise", m.role === "user" ? "justify-start" : "justify-end")}>
              <div
                className={cn(
                  "max-w-[85%] whitespace-pre-line rounded-lg px-4 py-2.5 leading-relaxed",
                  m.role === "user" && "rounded-ss-sm bg-primary text-on-primary",
                  m.role === "assistant" && !m.error && "rounded-se-sm border border-line bg-surface text-fg",
                  m.error && "rounded-se-sm border border-danger-fg/30 bg-danger-bg text-danger-fg",
                )}
              >
                <span className="sr-only">{m.role === "user" ? "אתם: " : `${title}: `}</span>
                {m.text}
                {m.error && lastQuestion ? (
                  <button
                    type="button"
                    onClick={() => void ask(lastQuestion)}
                    className="mt-2 flex min-h-11 items-center gap-1.5 text-sm font-semibold underline underline-offset-4"
                  >
                    <RotateCw aria-hidden="true" className="size-4" />
                    נסו שוב
                  </button>
                ) : null}
              </div>
            </div>
          ))
        )}
        {pending ? (
          <div className="flex justify-end">
            <div role="status" className="flex items-center gap-2 rounded-lg rounded-se-sm border border-line bg-surface px-4 py-3 text-sm text-fg-muted">
              <span aria-hidden="true" className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <span key={i} className="size-1.5 rounded-full bg-fg-muted motion-safe:animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
                ))}
              </span>
              הסוכן מקליד…
            </div>
          </div>
        ) : null}
      </div>

      <form onSubmit={onSubmit} className="mt-3">
        <label htmlFor={inputId} className="sr-only">
          שאלה לעוזר
        </label>
        <div className="flex items-end gap-2 rounded-md border border-control bg-surface p-1.5 shadow-xs transition-[border-color,box-shadow] duration-150 focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/25">
          <textarea
            ref={inputRef}
            id={inputId}
            rows={1}
            value={draft}
            maxLength={maxLength}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={onKeyDown}
            aria-describedby={counterId}
            placeholder="כתבו שאלה…"
            className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-2.5 py-2.5 text-base text-fg outline-none placeholder:text-fg-muted focus-visible:outline-none"
          />
          <button
            type="submit"
            disabled={pending || draft.trim() === ""}
            className="grid size-11 shrink-0 place-items-center rounded-md bg-primary text-on-primary transition-[background-color,transform,opacity] duration-150 ease-out hover:bg-primary-hover active:scale-95 disabled:opacity-45"
          >
            <ArrowUp aria-hidden="true" className="size-5" />
            <span className="sr-only">{pending ? "שולח…" : "שליחה"}</span>
          </button>
        </div>
        <p id={counterId} className={cn("mt-1.5 text-end text-2xs tabular", remaining < 50 ? "text-warning-fg" : "text-fg-muted")}>
          {remaining} תווים נותרו · Enter לשליחה, Shift+Enter לשורה חדשה
        </p>
      </form>
    </div>
  );
}
