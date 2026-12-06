import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

export type RateLimitLimit = "otp" | "verify" | "contact" | "apply";

function getRateLimit(prefix: RateLimitLimit) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;
    if (!url || !token) return null;

    const redis = new Redis({ url, token });
    const limits: Record<RateLimitLimit, number> = {
        otp: 3,
        verify: 10,
        contact: 5,
        apply: 3,
    };
    return new Ratelimit({
        redis,
        prefix: `navagatha:${prefix}`,
        limiter: Ratelimit.fixedWindow(limits[prefix], "15 m"),
        analytics: true,
    });
}

export async function checkAuthRateLimit(
    prefix: RateLimitLimit,
    email: string,
    request: Request
): Promise<{ allowed: boolean; missingConfiguration: boolean }> {
    const limiter = getRateLimit(prefix);
    if (!limiter) return { allowed: false, missingConfiguration: true };

    const forwarded = request.headers.get("x-forwarded-for");
    const ip = forwarded?.split(",")[0]?.trim() || "unknown";
    const emailKey = `email:${email.trim().toLowerCase()}`;
    const ipKey = `ip:${ip}`;

    const [emailResult, ipResult] = await Promise.all([
        limiter.limit(emailKey),
        limiter.limit(ipKey),
    ]);
    return { allowed: emailResult.success && ipResult.success, missingConfiguration: false };
}
