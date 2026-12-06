import "server-only";

/** Same-origin check for state-changing requests (defence in depth on top of SameSite=Strict). */
export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return !!host && new URL(origin).host === host;
  } catch {
    return false;
  }
}

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  return forwarded?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
}

type Bucket = number[];
const g = globalThis as unknown as { __exRate?: Map<string, Bucket> };
const buckets = (g.__exRate ??= new Map<string, Bucket>());

/**
 * In-memory sliding-window limiter. Good enough for one local/serverless instance; behind several
 * instances each keeps its own counter (documented limitation).
 */
export function rateLimit(key: string, limit: number, windowMs: number): { ok: true } | { ok: false; retryAfter: number } {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((hits[0] + windowMs - now) / 1000)) };
  }
  hits.push(now);
  buckets.set(key, hits);
  if (buckets.size > 2000) {
    for (const [k, v] of buckets) if (v.every((t) => now - t >= windowMs)) buckets.delete(k);
    // Still too many live keys (spoofed IPs): drop the oldest ones so memory stays bounded.
    for (const k of buckets.keys()) {
      if (buckets.size <= 2000) break;
      buckets.delete(k);
    }
  }
  return { ok: true };
}

export function json(body: Record<string, unknown>, status = 200, headers?: HeadersInit) {
  return Response.json(body, { status, headers });
}

export const tooLarge = () => json({ ok: false, error: "הבקשה גדולה מדי" }, 413);

export function tooMany(retryAfter: number) {
  return json({ ok: false, error: "יותר מדי בקשות. נסו שוב בעוד כמה דקות." }, 429, { "Retry-After": String(retryAfter) });
}

export const MAX_BODY_BYTES = 32 * 1024;

/** Parsed JSON object, `null` when invalid, `"too-large"` when the body exceeds 32KB (answer 413). */
export async function readJson(request: Request): Promise<Record<string, unknown> | null | "too-large"> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > MAX_BODY_BYTES) return "too-large";
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return "too-large";
    const body: unknown = JSON.parse(text);
    return typeof body === "object" && body !== null && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}
