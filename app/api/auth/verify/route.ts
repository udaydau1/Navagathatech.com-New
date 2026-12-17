import { NextResponse } from "next/server";
import { verifyOTP, createSession } from "@/lib/auth";
import { checkAuthRateLimit } from "@/lib/rate-limit";
import { csrfResponse, sameOriginRequest } from "@/lib/request-security";

export async function POST(req: Request) {
    try {
        if (!sameOriginRequest(req)) return csrfResponse();
        const body = await req.json().catch(() => null);
        const email = body?.email;
        const code = body?.code;

        if (typeof email !== "string" || typeof code !== "string") {
            return NextResponse.json({ message: "Email and code are required." }, { status: 400 });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (normalizedEmail !== "hr@navagathatech.com" || !/^\d{6}$/.test(code)) {
            return NextResponse.json({ message: "Invalid or expired code." }, { status: 401 });
        }

        const result = await checkAuthRateLimit("verify", normalizedEmail, req);
        if (result.missingConfiguration) {
            return NextResponse.json({ message: "Verification service is unavailable." }, { status: 503 });
        }
        if (!result.allowed) {
            return NextResponse.json({ message: "Invalid or expired code." }, { status: 429 });
        }

        const isValid = await verifyOTP(normalizedEmail, code);

        if (!isValid) {
            return NextResponse.json({ message: "Invalid or expired code." }, { status: 401 });
        }

        await createSession(normalizedEmail);

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Verify API Error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
