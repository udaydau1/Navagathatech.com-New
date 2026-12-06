import { NextResponse } from "next/server";
import { Resend } from "resend";
import { checkAuthRateLimit } from "@/lib/rate-limit";
import { csrfResponse, sameOriginRequest } from "@/lib/request-security";

// Force this route to be dynamic (runtime-only, not pre-rendered at build time)
export const dynamic = 'force-dynamic';

class InputError extends Error {}

const htmlEntities: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
};

function readText(value: unknown, label: string, maxLength: number, required = false): string {
    if (typeof value !== "string") throw new InputError(`${label} must be text.`);
    const text = value.trim();
    if (required && !text) throw new InputError(`${label} is required.`);
    if (text.length > maxLength) throw new InputError(`${label} is too long.`);
    return text;
}

function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

export async function POST(req: Request) {
    try {
        if (!sameOriginRequest(req)) return csrfResponse();
        let body: Record<string, unknown>;
        try {
            body = await req.json();
        } catch {
            return NextResponse.json({ success: false, message: "The request body must be valid JSON." }, { status: 400 });
        }
        if (!body || typeof body !== "object" || Array.isArray(body)) {
            return NextResponse.json({ success: false, message: "The request body is invalid." }, { status: 400 });
        }
        const name = readText(body?.name, "Name", 150, true);
        const email = readText(body?.email, "Email", 254, true);
        const company = readText(body?.company ?? "", "Company", 200);
        const subject = readText(body?.subject, "Subject", 160, true).replace(/[\r\n]+/g, " ");
        const message = readText(body?.message, "Message", 10000, true);
        const country = readText(body?.country ?? "", "Country", 100);
        const inquiryType = readText(body?.inquiryType ?? "project", "Inquiry type", 40, true);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return NextResponse.json({ success: false, message: "Enter a valid email address." }, { status: 400 });
        }
        if (!["project", "partnership", "resourcing"].includes(inquiryType)) {
            return NextResponse.json({ success: false, message: "Choose a valid enquiry type." }, { status: 400 });
        }
        const publicLimit = await checkAuthRateLimit("contact", email, req);
        if (publicLimit.missingConfiguration) {
            return NextResponse.json({ success: false, message: "Service unavailable." }, { status: 503 });
        }
        if (!publicLimit.allowed) {
            return NextResponse.json({ success: false, message: "Please try again later." }, { status: 429 });
        }

        const safeName = escapeHtml(name);
        const safeEmail = escapeHtml(email);
        const safeCompany = escapeHtml(company || "Not provided");
        const safeSubject = escapeHtml(subject);
        const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br />");
        const safeCountry = escapeHtml(country || "Not provided");
        const inquiryLabel = { project: "Software project", partnership: "Subcontracting / white-label partnership", resourcing: "Dedicated resources" }[inquiryType as "project" | "partnership" | "resourcing"];

        // Check if API key is present
        const apiKey = process.env.RESEND_API_KEY;
        if (!apiKey) {
            console.error("DEBUG: RESEND_API_KEY is missing from environment variables.");
            return NextResponse.json({
                success: false,
                message: "Server configuration error: Email service not configured."
            }, { status: 500 });
        }

        // Initialize Resend with API key at runtime
        const resend = new Resend(apiKey);

        // Send email using Resend
        const { error } = await resend.emails.send({
            from: "Navagatha Tech <contact@navagathatech.com>",
            to: ["info@navagathatech.com"],
            subject: `New ${inquiryLabel} enquiry: ${subject}`,
            replyTo: email,
            html: `
                <h2>New Contact Form Submission</h2>
                <p><strong>Enquiry type:</strong> ${inquiryLabel}</p>
                <p><strong>Name:</strong> ${safeName}</p>
                <p><strong>Email:</strong> ${safeEmail}</p>
                <p><strong>Company:</strong> ${safeCompany}</p>
                <p><strong>Country / region:</strong> ${safeCountry}</p>
                <p><strong>Subject:</strong> ${safeSubject}</p>
                <p><strong>Message:</strong></p>
                <p>${safeMessage}</p>
            `,
            text: `Enquiry type: ${inquiryLabel}\nName: ${name}\nEmail: ${email}\nCompany: ${company || "Not provided"}\nCountry / region: ${country || "Not provided"}\nSubject: ${subject}\n\n${message}`,
        });

        if (error) {
            console.error("Resend Error:", error);
            return NextResponse.json({
                success: false,
                message: `Email service error: ${error.message || "Unknown error"}`
            }, { status: 500 });
        }

        const { error: confirmationError } = await resend.emails.send({
            from: "Navagatha Tech <contact@navagathatech.com>",
            to: [email],
            subject: "We received your enquiry | Navagatha Tech",
            text: `Hello ${name},\n\nThank you for contacting Navagatha Tech. We have received your enquiry about: ${subject}. Our team will review it and follow up using this email address.\n\nRegards,\nNavagatha Tech`,
            html: `<p>Hello ${safeName},</p><p>Thank you for contacting Navagatha Tech. We have received your enquiry about <strong>${safeSubject}</strong>. Our team will review it and follow up using this email address.</p><p>Regards,<br />Navagatha Tech</p>`,
        });

        if (confirmationError) {
            console.error("Enquiry confirmation email failed:", confirmationError);
            return NextResponse.json({
                success: true,
                confirmationSent: false,
                message: "Your enquiry reached our team, but we could not send a confirmation email. We will follow up using the address you provided."
            }, { status: 200 });
        }

        return NextResponse.json({
            success: true,
            message: "Your message has been received and sent to our team."
        }, { status: 200 });

    } catch (error) {
        if (error instanceof InputError) {
            return NextResponse.json({ success: false, message: error.message }, { status: 400 });
        }
        console.error("Contact Form Error:", error);
        return NextResponse.json({
            success: false,
            message: "Failed to send message. Please try again later."
        }, { status: 500 });
    }
}
