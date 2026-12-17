import assert from "node:assert/strict";
import test from "node:test";
import { SignJWT, jwtVerify } from "jose";
import { getJwtSecret, getNextOtpAttempt } from "../lib/auth";
import { detectResumeType } from "../lib/resume";
import { escapeHtml, isValidEmailAddress, sendMail } from "../lib/mailer";
import { sameOriginRequest } from "../lib/request-security";
import { serializeJsonLd } from "../lib/schema";
import { validateNewJobPayload } from "../lib/jobs";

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

test("rejects an arbitrary ZIP archive disguised as a DOCX", () => {
    const fakeZip = Buffer.concat([Buffer.from([0x50, 0x4b, 0x03, 0x04]), Buffer.from("malicious/payload.exe")]);
    assert.equal(detectResumeType(fakeZip), null);
});

test("accepts a valid DOCX OOXML header", () => {
    const validDocx = Buffer.concat([
        Buffer.from([0x50, 0x4b, 0x03, 0x04]),
        Buffer.from("[Content_Types].xml word/document.xml"),
    ]);
    assert.equal(detectResumeType(validDocx), "docx");
});

test("rejects header injection in email addresses and SMTP subjects", async () => {
    assert.equal(isValidEmailAddress("user@example.com\r\nBcc: evil@attacker.test"), false);
    assert.equal(isValidEmailAddress("valid.user@navagathatech.com"), true);

    process.env.SMTP_USER = "no-reply@navagathatech.com";
    process.env.SMTP_PASS = "dummy-password";
    await assert.rejects(() =>
        sendMail({
            fromName: "Test",
            to: ["info@navagathatech.com"],
            subject: "Enquiry\r\nBcc: evil@attacker.test",
            html: "<p>Hello</p>",
        })
    );
    delete process.env.SMTP_USER;
    delete process.env.SMTP_PASS;
});

test("escapes HTML and JSON-LD script-breaking sequences", () => {
    assert.equal(escapeHtml("<script>alert('xss')</script>"), "&lt;script&gt;alert(&#39;xss&#39;)&lt;/script&gt;");
    const serialized = serializeJsonLd({ text: "</script><script>alert(1)</script>" });
    assert.equal(serialized.includes("</script>"), false);
});

test("rejects cross-origin and cross-site requests in sameOriginRequest", () => {
    const crossOrigin = new Request("https://www.navagathatech.com/api/contact", {
        method: "POST",
        headers: { origin: "https://evil.example" },
    });
    assert.equal(sameOriginRequest(crossOrigin), false);

    const crossSiteFetch = new Request("https://www.navagathatech.com/api/contact", {
        method: "POST",
        headers: {
            origin: "https://www.navagathatech.com",
            "sec-fetch-site": "cross-site",
        },
    });
    assert.equal(sameOriginRequest(crossSiteFetch), false);

    const validOrigin = new Request("https://www.navagathatech.com/api/contact", {
        method: "POST",
        headers: {
            origin: "https://www.navagathatech.com",
            "sec-fetch-site": "same-origin",
        },
    });
    assert.equal(sameOriginRequest(validOrigin), true);
});

test("strips disallowed properties when validating new job payloads", () => {
    const validated = validateNewJobPayload({
        id: "override-id",
        title: "Senior IBM i Engineer",
        department: "Engineering",
        location: "Mumbai, IN",
        type: "Full-time",
        description: "Build and modernize IBM i workloads.",
        overview: "Full role overview.",
        responsibilities: ["Design RPG APIs"],
        requirements: ["5+ years IBM i"],
        benefits: ["Health insurance"],
    });
    assert.equal("id" in validated, false);
    assert.equal(validated.slug, "senior-ibm-i-engineer");
});

test("enforces bounded in-memory rate limit for public forms when Redis is unset", async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    const { checkPublicFormRateLimit } = await import("../lib/rate-limit");
    const uniqueEmail = `rate-test-${Date.now()}@example.com`;
    for (let i = 0; i < 5; i += 1) {
        const res = await checkPublicFormRateLimit(
            "contact",
            uniqueEmail,
            new Request("http://localhost/api/contact", { headers: { "x-real-ip": "203.0.113.10" } })
        );
        assert.equal(res.allowed, true);
    }
    const sixth = await checkPublicFormRateLimit(
        "contact",
        uniqueEmail,
        new Request("http://localhost/api/contact", { headers: { "x-real-ip": "203.0.113.10" } })
    );
    assert.equal(sixth.allowed, false);
});
