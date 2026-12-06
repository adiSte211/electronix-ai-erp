"use client";

import { useEffect, useState } from "react";

/** "עודכן לפני X": relative time since the server read the data. */
export function LastUpdated({ at }: { at: number }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = window.setInterval(tick, 15_000);
    return () => window.clearInterval(t);
  }, []);
  if (now === null) return <>נתוני הדשבורד נטענו עכשיו</>;
  const s = Math.max(0, Math.round((now - at) / 1000));
  const text = s < 45 ? "לפני כמה שניות" : s < 3600 ? `לפני ${Math.max(1, Math.round(s / 60))} דקות` : `לפני ${Math.round(s / 3600)} שעות`;
  return <>עודכן {text}</>;
}
