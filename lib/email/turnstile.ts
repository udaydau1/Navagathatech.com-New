const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type TurnstileResult = "ok" | "failed" | "unavailable";

function allowedHostnames(): string[] {
  const extra = (process.env.TURNSTILE_ALLOWED_HOSTNAMES || "").split(",").map((s) => s.trim()).filter(Boolean);
  const defaults = ["www.navagathatech.com", "navagathatech.com"];
  if (process.env.NODE_ENV !== "production") defaults.push("localhost");
  return [...defaults, ...extra];
}

/**
 * Verifies a Turnstile token server-side. Fails closed: no secret, network error,
 * or any non-success => request rejected.
 */
export async function verifyTurnstile(token: unknown, action: string, remoteIp?: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) return "unavailable";
  // Cloudflare's published test key returns hostname "example.com" and no
  // action. Accept that response only in local development, never production.
  const localTestSecret =
    process.env.NODE_ENV !== "production" &&
    secret === "1x0000000000000000000000000000000AA";
  if (typeof token !== "string" || token.length < 10 || token.length > 2048) return "failed";

  const form = new URLSearchParams({ secret, response: token });
  if (remoteIp && remoteIp !== "unknown") form.set("remoteip", remoteIp);

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8_000);
  try {
    const res = await fetch(VERIFY_URL, { method: "POST", body: form, signal: ctrl.signal, cache: "no-store" });
    if (!res.ok) return "unavailable";
    const data = (await res.json()) as { success?: boolean; hostname?: string; action?: string };
    if (data.success !== true) return "failed";
    if (localTestSecret) return data.hostname === "example.com" ? "ok" : "failed";
    // Binds the token to our site and to this specific form.
    if (!data.hostname || !allowedHostnames().includes(data.hostname)) return "failed";
    if (data.action !== action) return "failed";
    return "ok";
  } catch {
    return "unavailable";
  } finally {
    clearTimeout(timer);
  }
}
