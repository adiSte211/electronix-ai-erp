import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { jwtVerify, SignJWT } from "jose";

export const SESSION_COOKIE = "ex_session";
export const SESSION_MAX_AGE = 8 * 60 * 60; // 8 hours, in seconds

function key(): Uint8Array {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET is missing or shorter than 32 characters");
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(username: string): Promise<string> {
  return new SignJWT({ t: Date.now() })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(username)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key());
}

/**
 * Logout revocation for the single admin: tokens issued before the last logout are rejected.
 * Kept in memory on globalThis (shared by proxy and handlers); with several instances each has its own value.
 */
const g = globalThis as unknown as { __exValidAfter?: number }; // epoch ms

export function revokeSessions(): void {
  g.__exValidAfter = Date.now();
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return typeof payload.t === "number" && payload.t > (g.__exValidAfter ?? 0);
  } catch {
    return false;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE,
};

/** Route handlers: true when the request carries a valid admin session. */
export async function hasSession(): Promise<boolean> {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/**
 * Pages: second line of defence behind proxy.ts. Reading cookies() also makes the page dynamic,
 * so admin data is never prerendered into the build.
 */
export async function requireSession(): Promise<void> {
  if (!(await hasSession())) redirect("/login");
}
