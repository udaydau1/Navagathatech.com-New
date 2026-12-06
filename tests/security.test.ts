import assert from "node:assert/strict";
import test from "node:test";
import { SignJWT, jwtVerify } from "jose";
import { getJwtSecret, getNextOtpAttempt } from "../lib/auth";
import { detectResumeType } from "../lib/resume";

process.env.JWT_SECRET = "a".repeat(32);
process.env.OTP_HMAC_SECRET = "b".repeat(32);

test("rejects a JWT signed with a different secret", async () => {
    const forged = await new SignJWT({ email: "hr@navagathatech.com" })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("8h")
        .sign(new TextEncoder().encode("c".repeat(32)));

    await assert.rejects(() => jwtVerify(forged, getJwtSecret(), { algorithms: ["HS256"] }));
});

test("rejects an expired JWT", async () => {
    const expired = await new SignJWT({ email: "hr@navagathatech.com" })
        .setProtectedHeader({ alg: "HS256" })
        .setIssuedAt(Math.floor(Date.now() / 1000) - 7200)
        .setExpirationTime(Math.floor(Date.now() / 1000) - 3600)
        .sign(getJwtSecret());

    await assert.rejects(() => jwtVerify(expired, getJwtSecret(), { algorithms: ["HS256"] }));
});

test("invalidates OTP and initiates lockout on the fifth wrong attempt", () => {
    for (let attempts = 0; attempts < 4; attempts += 1) {
        const result = getNextOtpAttempt(attempts);
        assert.equal(result.invalidatesOtp, false);
    }
    const locked = getNextOtpAttempt(4);
    assert.equal(locked.attempts, 5);
    assert.equal(locked.invalidatesOtp, true);
});

test("exposes rate-limit configuration as unavailable instead of using an insecure fallback", async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    const { checkAuthRateLimit } = await import("../lib/rate-limit");
    const result = await checkAuthRateLimit("otp", "hr@navagathatech.com", new Request("http://localhost/api/auth/otp"));
    assert.equal(result.missingConfiguration, true);
    assert.equal(result.allowed, false);
});

test("rejects an executable disguised as a PDF", () => {
    const executable = Buffer.from("MZ" + "not-a-real-pdf");
    assert.equal(detectResumeType(executable), null);
});
