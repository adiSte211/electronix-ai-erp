/**
 * Israeli mobile phone helpers (shared by client and server).
 * Accepts: 0501234567, 050-1234567, 050 123 4567, +972501234567, 972-50-123-4567.
 * Canonical storage/display format: 050-1234567.
 */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Returns the 10-digit local form (05XXXXXXXX) or null when it is not an Israeli mobile number. */
export function toLocalMobile(value: string): string | null {
  let d = digitsOnly(value);
  if (d.startsWith("972")) d = "0" + d.slice(3);
  return /^05\d{8}$/.test(d) ? d : null;
}

export function isIsraeliMobile(value: string): boolean {
  return toLocalMobile(value) !== null;
}

/** 0501234567 -> 050-1234567. Returns the input unchanged when it is not valid. */
export function formatIsraeliMobile(value: string): string {
  const local = toLocalMobile(value);
  return local ? `${local.slice(0, 3)}-${local.slice(3)}` : value;
}
