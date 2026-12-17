import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitLimit = "otp" | "verify" | "contact" | "apply";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_IN_MEMORY_KEYS = 2000;
const LIMITS: Record<RateLimitLimit, number> = {
    otp: 3,
    verify: 10,
    contact: 5,
    apply: 3,
};

const inMemoryWindows = new Map<string, { count: number; resetAt: number }>();

function getRateLimit(prefix: RateLimitLimit) {
    const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
    if (!url || !token) return null;

    const redis = new Redis({ url, token });
    return new Ratelimit({
        redis,
        prefix: `navagatha:${prefix}`,
        limiter: Ratelimit.fixedWindow(LIMITS[prefix], "15 m"),
        analytics: true,
    });
}

function getClientIp(request: Request): string {
    const realIp = request.headers.get("x-real-ip")?.trim();
    if (realIp && /^[a-fA-F0-9.:]{3,45}$/.test(realIp)) {
        return realIp;
    }
    const forwarded = request.headers.get("x-forwarded-for");
    const firstIp = forwarded?.split(",")[0]?.trim();
    if (firstIp && /^[a-fA-F0-9.:]{3,45}$/.test(firstIp)) {
        return firstIp;
    }
    return "unknown";
}

function checkInMemoryWindow(key: string, limit: number, now: number): boolean {
    const existing = inMemoryWindows.get(key);
    if (!existing || now >= existing.resetAt) {
        if (inMemoryWindows.size >= MAX_IN_MEMORY_KEYS) {
            for (const [entryKey, entryValue] of inMemoryWindows) {
                if (now >= entryValue.resetAt) {
                    inMemoryWindows.delete(entryKey);
                }
            }
            if (inMemoryWindows.size >= MAX_IN_MEMORY_KEYS) {
                const oldestKey = inMemoryWindows.keys().next().value;
                if (oldestKey !== undefined) {
                    inMemoryWindows.delete(oldestKey);
                }
            }
        }
        inMemoryWindows.set(key, { count: 1, resetAt: now + WINDOW_MS });
        return true;
    }

    if (existing.count >= limit) {
        return false;
    }
    existing.count += 1;
    return true;
}

export async function checkAuthRateLimit(
    prefix: RateLimitLimit,
    email: string,
    request: Request
): Promise<{ allowed: boolean; missingConfiguration: boolean }> {
    const limiter = getRateLimit(prefix);
    if (!limiter) return { allowed: false, missingConfiguration: true };

    const ip = getClientIp(request);
    const emailKey = `email:${email.trim().toLowerCase().slice(0, 254)}`;
    const ipKey = `ip:${ip}`;

    const [emailResult, ipResult] = await Promise.all([
        limiter.limit(emailKey),
        limiter.limit(ipKey),
    ]);
    return { allowed: emailResult.success && ipResult.success, missingConfiguration: false };
}

export async function checkPublicFormRateLimit(
    prefix: Extract<RateLimitLimit, "contact" | "apply">,
    email: string,
    request: Request
): Promise<{ allowed: boolean }> {
    const limiter = getRateLimit(prefix);
    const ip = getClientIp(request);
    const normalizedEmail = email.trim().toLowerCase().slice(0, 254);

    if (limiter) {
        const [emailResult, ipResult] = await Promise.all([
            limiter.limit(`email:${normalizedEmail}`),
            limiter.limit(`ip:${ip}`),
        ]);
        return { allowed: emailResult.success && ipResult.success };
    }

    const now = Date.now();
    const limit = LIMITS[prefix];
    const emailAllowed = checkInMemoryWindow(`${prefix}:email:${normalizedEmail}`, limit, now);
    const ipAllowed = checkInMemoryWindow(`${prefix}:ip:${ip}`, limit, now);
    return { allowed: emailAllowed && ipAllowed };
}
