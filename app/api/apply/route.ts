import { NextResponse } from "next/server";
import { Resend } from "resend";
import { randomUUID } from "node:crypto";
import { detectResumeType } from "@/lib/resume";
import { checkAuthRateLimit } from "@/lib/rate-limit";
import { csrfResponse, sameOriginRequest } from "@/lib/request-security";

// Force dynamic rendering
export const dynamic = 'force-dynamic';

class InputError extends Error {}

const htmlEntities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character]);
}

function formText(value: FormDataEntryValue | null, label: string, maxLength: number, required = false): string {
  if (typeof value !== "string") throw new InputError(`${label} is required.`);
  const text = value.trim();
  if (required && !text) throw new InputError(`${label} is required.`);
  if (text.length > maxLength) throw new InputError(`${label} is too long.`);
  return text;
}

export async function POST(req: Request) {
  try {
    if (!sameOriginRequest(req)) return csrfResponse();
    // Initialize Resend at runtime
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ success: false, message: "Email service not configured" }, { status: 500 });
    }
    const resend = new Resend(apiKey);

    const formData = await req.formData();

    const name = formText(formData.get("name"), "Name", 150, true);
    const email = formText(formData.get("email"), "Email", 254, true);
    const phone = formText(formData.get("phone"), "Phone", 50, true);
    const experience = formText(formData.get("experience"), "Experience", 100, true);
    const message = formText(formData.get("message"), "Message", 10000);
    const jobTitle = formText(formData.get("jobTitle"), "Job title", 160, true).replace(/[\r\n]+/g, " ");
    const resumeValue = formData.get("resume");
    const resume = resumeValue instanceof File ? resumeValue : null;

    if (!resume) {
      return NextResponse.json({ success: false, message: "Resume is required" }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ success: false, message: "Enter a valid email address." }, { status: 400 });
    }
    const publicLimit = await checkAuthRateLimit("apply", email, req);
    if (publicLimit.missingConfiguration) {
      return NextResponse.json({ success: false, message: "Service unavailable." }, { status: 503 });
    }
    if (!publicLimit.allowed) {
      return NextResponse.json({ success: false, message: "Please try again later." }, { status: 429 });
    }
    if (resume.size > 5 * 1024 * 1024) {
      return NextResponse.json({ success: false, message: "Upload a PDF, DOC or DOCX resume no larger than 5 MB." }, { status: 400 });
    }
    const arrayBuffer = await resume.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const resumeType = detectResumeType(buffer);
    if (!resumeType) {
      return NextResponse.json({ success: false, message: "Upload a PDF, DOC or DOCX resume no larger than 5 MB." }, { status: 400 });
    }
    const generatedResumeName = `resume-${randomUUID()}.${resumeType}`;

    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safePhone = escapeHtml(phone);
    const safeExperience = escapeHtml(experience);
    const safeMessage = escapeHtml(message || "No message provided.").replace(/\r?\n/g, "<br />");
    const safeJobTitle = escapeHtml(jobTitle);
    const subjectName = name.replace(/[\r\n]+/g, " ");

    // Send email to HR
    const { error: hrError } = await resend.emails.send({
      from: "Navagatha Careers <contact@navagathatech.com>",
      to: ["hr@navagathatech.com"],
      subject: `New Job Application: ${jobTitle} - ${subjectName}`,
      replyTo: email,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #333;">
          <h2 style="color: #0F172A;">New Candidate Application</h2>
          <hr />
          <p><strong>Job Title:</strong> ${safeJobTitle}</p>
          <p><strong>Candidate Name:</strong> ${safeName}</p>
          <p><strong>Email ID:</strong> ${safeEmail}</p>
          <p><strong>Phone Number:</strong> ${safePhone}</p>
          <p><strong>Experience:</strong> ${safeExperience}</p>
          <p><strong>Cover Letter / Message:</strong></p>
          <p style="background: #F8FAFC; padding: 15px; border-radius: 8px; border: 1px solid #E2E8F0;">
            ${safeMessage}
          </p>
          <hr />
          <p style="font-size: 12px; color: #64748B;">This application was submitted via navagathatech.com/careers</p>
        </div>
      `,
      attachments: [
        {
          filename: generatedResumeName,
          content: buffer,
        },
      ],
    });

    if (hrError) {
      console.error("HR Email Error:", hrError);
      return NextResponse.json({ success: false, message: "Failed to notify HR" }, { status: 500 });
    }

    // Send confirmation email to Applicant
    const { error: applicantError } = await resend.emails.send({
      from: "Navagatha Tech <no_reply@navagathatech.com>",
      to: [email],
      subject: `Application Received: ${jobTitle} at Navagatha Tech`,
      html: `
        <div style="font-family: sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0F172A;">Hello ${safeName},</h2>
          <p>Thank you for your interest in the <strong>${safeJobTitle}</strong> position at Navagatha Tech Pvt. Ltd.</p>
          <p>We've successfully received your application and your CV. Our recruitment team is currently reviewing your profile to see if there's a good match.</p>
          <div style="background: #F8FAFC; padding: 20px; border-radius: 12px; border: 1px solid #E2E8F0; margin: 25px 0;">
            <p style="margin: 0; font-size: 14px; color: #64748B;">Applied for:</p>
            <p style="margin: 5px 0 0; font-weight: bold; font-size: 18px; color: #0F172A;">${safeJobTitle}</p>
          </div>
          <p>If your experience aligns with our requirements, we will reach out to you for the next steps in our hiring process.</p>
          <p>We appreciate the time you took to apply and wish you the best of luck!</p>
          <br />
          <p>Best Regards,</p>
          <p><strong>Team Navagatha</strong><br />Navagatha Tech Pvt. Ltd.</p>
          <hr style="border: none; border-top: 1px solid #EEE; margin: 30px 0;" />
          <p style="font-size: 11px; color: #999; text-align: center;">
            This is an auto-generated email. Please do not reply.<br />
            Andheri (W), Mumbai, India | <a href="https://www.navagathatech.com">navagathatech.com</a>
          </p>
        </div>
      `,
    });

    if (applicantError) {
      console.error("Applicant Email Error:", applicantError);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof InputError) {
      return NextResponse.json({ success: false, message: error.message }, { status: 400 });
    }
    console.error("API Error:", error);
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 });
  }
}
