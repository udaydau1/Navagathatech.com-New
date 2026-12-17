import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { Redis } from "@upstash/redis";

function requiredSecret(name: string, minimumLength = 32): string {
    const value = process.env[name];
    if (!value || value.length < minimumLength) {
        throw new Error(`${name} must be set and contain at least ${minimumLength} characters.`);
    }
    return value;
}

export function getJwtSecret(): Uint8Array {
    return new TextEncoder().encode(requiredSecret("JWT_SECRET"));
}

export function getOtpSecret(): string {
    return requiredSecret("OTP_HMAC_SECRET");
}

function getRedis(): Redis {
    const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
    if (!url || !token) {
        throw new Error("OTP storage is not configured.");
    }
    return new Redis({ url, token });
}

function normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
}

export function getNextOtpAttempt(attempts: number): { invalidatesOtp: boolean; attempts: number } {
    const nextAttempts = attempts + 1;
    return { invalidatesOtp: nextAttempts >= 5, attempts: nextAttempts };
}

export function hashOtp(email: string, code: string): string {
    return createHmac("sha256", getOtpSecret()).update(`${normalizeEmail(email)}:${code}`).digest("hex");
}

export function otpCodesMatch(email: string, expectedHex: string, suppliedCode: string): boolean {
    if (!/^\d{6}$/.test(suppliedCode)) {
        return false;
    }
    const suppliedHash = hashOtp(email, suppliedCode);
    const expected = Buffer.from(expectedHex, "hex");
    const supplied = Buffer.from(suppliedHash, "hex");
    return expected.length === supplied.length && timingSafeEqual(expected, supplied);
}

export async function generateOTP(email: string): Promise<string> {
    const redis = getRedis();
    const normalizedEmail = normalizeEmail(email);
    const key = `otp:${createHmac("sha256", getOtpSecret()).update(normalizedEmail).digest("hex")}`;
    const code = randomInt(100000, 1000000).toString();
    await redis.set(key, JSON.stringify({
        hash: hashOtp(normalizedEmail, code),
        expiresAt: Date.now() + 10 * 60 * 1000,
        attempts: 0,
    }), { ex: 600 });
    return code;
}

export async function verifyOTP(email: string, code: string): Promise<boolean> {
    const redis = getRedis();
    const normalizedEmail = normalizeEmail(email);
    const emailId = createHmac("sha256", getOtpSecret()).update(normalizedEmail).digest("hex");
    const otpKey = `otp:${emailId}`;
    const lockKey = `otp-lock:${emailId}`;

    if (await redis.get(lockKey)) return false;

    const raw = await redis.get<string>(otpKey);
    if (!raw) return false;

    const entry = typeof raw === "string" ? JSON.parse(raw) as { hash: string; expiresAt: number; attempts: number } : raw as { hash: string; expiresAt: number; attempts: number };
    if (!entry || Date.now() > entry.expiresAt) {
        await redis.del(otpKey);
        return false;
    }

    const suppliedHash = Buffer.from(hashOtp(normalizedEmail, code), "hex");
    const expectedHash = Buffer.from(entry.hash, "hex");
    const valid = expectedHash.length === suppliedHash.length && timingSafeEqual(expectedHash, suppliedHash);

    if (valid) {
        await redis.del(otpKey);
        await redis.del(lockKey);
        return true;
    }

    const attempt = getNextOtpAttempt(entry.attempts);
    if (attempt.invalidatesOtp) {
        await redis.del(otpKey);
        await redis.set(lockKey, "1", { ex: 900 });
    } else {
        const remainingSeconds = Math.max(1, Math.ceil((entry.expiresAt - Date.now()) / 1000));
        await redis.set(otpKey, JSON.stringify({ ...entry, attempts: attempt.attempts }), { ex: remainingSeconds });
    }
    return false;
}

export async function isOtpLocked(email: string): Promise<boolean> {
    const redis = getRedis();
    const emailId = createHmac("sha256", getOtpSecret()).update(normalizeEmail(email)).digest("hex");
    return Boolean(await redis.get(`otp-lock:${emailId}`));
}

export async function createSession(email: string) {
    if (normalizeEmail(email) !== "hr@navagathatech.com") {
        throw new Error("Unauthorized admin email.");
    }
    const token = await new SignJWT({ email: normalizeEmail(email) })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt()
        .setExpirationTime("8h")
        .sign(getJwtSecret());

    (await cookies()).set("session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 8 * 60 * 60,
    });
}

export async function getSession() {
    const cookieStore = await cookies();
    const token = cookieStore.get("session")?.value;
    if (!token) return null;

    try {
        const { payload } = await jwtVerify(token, getJwtSecret(), { algorithms: ["HS256"] });
        if (typeof payload.email !== "string") return null;
        return { email: payload.email };
    } catch {
        return null;
    }
}

export async function logout() {
    (await cookies()).set("session", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        expires: new Date(0),
    });
}
