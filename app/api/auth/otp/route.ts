import { NextResponse } from "next/server";
import { Resend } from "resend";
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

        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
            return NextResponse.json(
                { success: false, message: "Verification service is unavailable." },
                { status: 503 }
            );
        }

        const otp = await generateOTP(email);
        const resend = new Resend(apiKey);
        const { error } = await resend.emails.send({
            from: "Navagatha Auth <no_reply@navagathatech.com>",
            to: [email],
            subject: "Your Login OTP - Navagatha Tech",
            html: `
                <div style="font-family:sans-serif;line-height:1.6;color:#333;max-width:600px;margin:0 auto;">
                    <h2 style="color:#0F172A;">Login Verification</h2>
                    <p>Your 6-digit verification code is:</p>
                    <p style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#0F172A;">${otp}</p>
                    <p>This code expires in 10 minutes and can only be used once.</p>
                </div>
            `,
        });

        if (error) {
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
