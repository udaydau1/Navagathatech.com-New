import { NextResponse } from "next/server";
import { createHash } from "node:crypto";

const PROD_ORIGINS = ["https://www.navagathatech.com", "https://navagathatech.com"];

export function allowedOrigins(): string[] {
  const extra = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim().replace(/\/$/, "")).filter(Boolean);
  const dev = process.env.NODE_ENV === "production" ? [] : ["http://localhost:3000", "http://127.0.0.1:3000"];
  return [...PROD_ORIGINS, ...extra, ...dev];
}

/** Strict allow-list. No Origin header => rejected. */
export function originAllowed(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin || !allowedOrigins().includes(origin)) return false;
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "same-site") return false;
  return true;
}

export function clientIp(req: Request): string {
  const h = req.headers;
  const candidate = h.get("x-vercel-forwarded-for")?.split(",")[0].trim() || h.get("x-real-ip")?.trim() || h.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  return /^[a-fA-F0-9:.]{3,45}$/.test(candidate) ? candidate : "unknown";
}

const NO_STORE = { "Cache-Control": "no-store" };

export function reply(status: number, message: string, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ success: status < 300, message, ...extra }, { status, headers: NO_STORE });
}

export const GENERIC_ERROR = "We could not send your message. Please try again later.";
export const REJECTED = "Request rejected.";

/** Browsers never send CORS headers from us: no Access-Control-Allow-* is ever emitted. Preflights get 204 with nothing. */
export function preflight() {
  return new NextResponse(null, { status: 204, headers: { ...NO_STORE, Allow: "POST" } });
}

/** Reads at most `max` bytes; returns null if exceeded. Does not trust Content-Length. */
export async function readBodyLimited(req: Request, max: number): Promise<Buffer | null> {
  const declared = Number(req.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > max) return null;
  if (!req.body) return Buffer.alloc(0);
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

// ---- rate limiting ---------------------------------------------------------
export type Limiter = (kind: "contact" | "apply", ip: string, email?: string) => Promise<"ok" | "limited" | "unavailable">;

let override: Limiter | null = null;
/** Test hook only. */
export function __setLimiterForTests(fn: Limiter | null) {
  if (process.env.NODE_ENV === "production") throw new Error("not allowed");
  override = fn;
}

const localWindows = new Map<string, { count: number; resetAt: number }>();

/** Bounded per-instance fallback for public forms; Turnstile remains required in production. */
function localRateLimit(key: string, limit: number, windowMs: number): "ok" | "limited" {
  const now = Date.now();
  const current = localWindows.get(key);
  if (current && current.resetAt > now) {
    if (current.count >= limit) return "limited";
    current.count += 1;
    return "ok";
  }

  if (localWindows.size >= 2000) {
    for (const [entryKey, entry] of localWindows) {
      if (entry.resetAt <= now) localWindows.delete(entryKey);
    }
    if (localWindows.size >= 2000) {
      const oldestKey = localWindows.keys().next().value;
      if (oldestKey !== undefined) localWindows.delete(oldestKey);
    }
  }
  localWindows.set(key, { count: 1, resetAt: now + windowMs });
  return "ok";
}

/**
 * Per-instance limits keep public email forms independent of Redis configuration.
 * Turnstile verification is still required before form processing and delivery.
 */
export const rateLimit: Limiter = async (kind, ip, email) => {
  if (override) return override(kind, ip, email);
  if (!email) {
    return localRateLimit(`ip:${kind}:${ip}`, 10, 60 * 60 * 1000);
  }
  const safeEmailKey = createHash("sha256").update(email.trim().toLowerCase()).digest("hex").slice(0, 24);
  const limit = kind === "contact" ? 5 : 3;
  const windowMs = 15 * 60 * 1000;
  const emailLimit = localRateLimit(`email:${kind}:${safeEmailKey}`, limit, windowMs);
  const emailIpLimit = localRateLimit(`email-ip:${kind}:${safeEmailKey}:${ip}`, limit, windowMs);
  return emailLimit === "limited" || emailIpLimit === "limited" ? "limited" : "ok";
};
