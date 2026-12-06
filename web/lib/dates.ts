/** Date helpers in the business time zone (Asia/Jerusalem). Keys are ISO `YYYY-MM-DD`. */
const ymd = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jerusalem",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Today's date in Israel as YYYY-MM-DD. */
export function todayIL(now: Date = new Date()): string {
  return ymd.format(now);
}

/** Calendar day (YYYY-MM-DD) of an Airtable date or datetime, in Israel. Empty string when invalid. */
export function dayKey(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : ymd.format(d);
}
