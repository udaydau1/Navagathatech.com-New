import { NextResponse } from "next/server";
import { loginCodeEmail } from "@/lib/email/templates";
import { mailConfigured, sendLoginCode } from "@/lib/email/mail";
import { generateOTP } from "@/lib/auth";
import { checkAuthRateLimit } from "@/lib/rate-limit";
import { csrfResponse, sameOriginRequest } from "@/lib/request-security";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
    try {
        if (!sameOriginRequest(req)) return csrfResponse();
        const body = await req.json().catch(() => null);
        const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
        const allowed = email.endsWith("@navagathatech.com");

        const genericSuccess = {
            success: true,
            message: "If the address is eligible, a verification code will be sent.",
        };

        if (!allowed) {
            return NextResponse.json(genericSuccess, { status: 200 });
        }

        const result = await checkAuthRateLimit("otp", email, req);
        if (result.missingConfiguration) {
            return NextResponse.json(
                { success: false, message: "Verification service is unavailable." },
                { status: 503 }
            );
        }
        if (!result.allowed) {
            return NextResponse.json(genericSuccess, { status: 429 });
        }

        if (!mailConfigured()) {
            return NextResponse.json(
                { success: false, message: "Verification service is unavailable." },
                { status: 503 }
            );
        }

        const otp = await generateOTP(email);
        const sent = await sendLoginCode({ to: email, ...loginCodeEmail(otp) });

        if (!sent) {
            return NextResponse.json(
                { success: false, message: "Verification service is unavailable." },
                { status: 503 }
            );
        }

        return NextResponse.json(genericSuccess, { status: 200 });
    } catch {
        return NextResponse.json(
            { success: false, message: "Verification service is unavailable." },
            { status: 503 }
        );
    }
}
