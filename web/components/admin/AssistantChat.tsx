"use client";

import { ChatPanel } from "@/components/ui/ChatPanel";

const SUGGESTIONS = ["מה ההכנסות החודש?", "כמה חשבוניות עוד לא שולמו?", "מה סך ההכנסות עד היום?"];

/** Chat with the manager agent: POST /api/admin/chat. The server enforces auth and the 500-character limit. */
export function AssistantChat({ variant }: { variant?: "tile" | "full" }) {
  return (
    <ChatPanel
      variant={variant}
      suggestions={SUGGESTIONS}
      send={async (message) => {
        let res: Response;
        try {
          res = await fetch("/api/admin/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message }),
            signal: AbortSignal.timeout(50_000),
          });
        } catch (err) {
          throw new Error(
            err instanceof Error && err.name === "TimeoutError"
              ? "העוזר לא ענה בזמן. נסו שוב או נסחו שאלה קצרה יותר."
              : "אין חיבור לשרת. בדקו את החיבור ונסו שוב.",
          );
        }
        if (res.status === 401) {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.assign("/login");
          throw new Error("פג תוקף הכניסה. מעביר לכניסה מחדש…");
        }
        const data = (await res.json().catch(() => null)) as { reply?: string; error?: string } | null;
        if (!res.ok || !data?.reply) throw new Error(data?.error ?? "לא התקבלה תשובה מהעוזר. נסו שוב בעוד רגע.");
        return data.reply;
      }}
    />
  );
}
