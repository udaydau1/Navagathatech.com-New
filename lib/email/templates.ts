import { escapeHtml } from "./validate";

const wrap = (title: string, inner: string, footer = "") =>
  `<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#1f2937;max-width:640px"><h2 style="color:#0F172A;margin:0 0 12px">${escapeHtml(title)}</h2>${inner}${footer ? `<hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0"/><p style="font-size:12px;color:#64748b">${footer}</p>` : ""}</div>`;

const row = (label: string, value: string) => `<p style="margin:4px 0"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`;
const block = (value: string) => `<div style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:8px;padding:12px;white-space:pre-wrap">${escapeHtml(value)}</div>`;

type Fields = [string, string][];

function toText(title: string, fields: Fields, message?: string) {
  return `${title}\n\n${fields.map(([k, v]) => `${k}: ${v}`).join("\n")}${message !== undefined ? `\n\nMessage:\n${message}` : ""}\n`;
}

export function enquiryEmail(f: { label: string; name: string; email: string; company: string; country: string; subject: string; message: string; consentAt: string }) {
  const fields: Fields = [
    ["Enquiry type", f.label], ["Name", f.name], ["Email", f.email], ["Company", f.company || "Not provided"],
    ["Country / region", f.country || "Not provided"], ["Subject", f.subject], ["Privacy consent", `given ${f.consentAt}`],
  ];
  return {
    html: wrap("New website enquiry", fields.map(([k, v]) => row(k, v)).join("") + `<p style="margin:12px 0 4px"><strong>Message:</strong></p>${block(f.message)}`, "Sent via the navagathatech.com contact form. Reply to answer the visitor directly."),
    text: toText("New website enquiry", fields, f.message),
  };
}

export function applicationEmail(f: { jobTitle: string; name: string; email: string; phone: string; experience: string; message: string; attachment: string; consentAt: string }) {
  const fields: Fields = [
    ["Role", f.jobTitle], ["Candidate", f.name], ["Email", f.email], ["Phone", f.phone], ["Experience", f.experience],
    ["CV", f.attachment], ["Privacy consent", `given ${f.consentAt}`],
  ];
  return {
    html: wrap("New job application", fields.map(([k, v]) => row(k, v)).join("") + `<p style="margin:12px 0 4px"><strong>Cover note:</strong></p>${block(f.message || "No message provided.")}`, "Sent via navagathatech.com/careers. Open attachments only if you expected this application."),
    text: toText("New job application", fields, f.message || "No message provided."),
  };
}

// The visitor acknowledgement deliberately echoes only the (charset-restricted) name.
export function acknowledgementEmail(kind: "enquiry" | "career", name: string) {
  const what = kind === "career" ? "your job application" : "your enquiry";
  const html = wrap(`Hello ${name},`, `<p>Thank you. We have received ${what} and our team will be in touch using this email address if there is a next step.</p><p>Regards,<br/>Navagatha Tech Pvt. Ltd.</p>`, "This is an automatic acknowledgement. Please do not include sensitive information in replies. We never ask for payment or passwords by email.");
  const text = `Hello ${name},\n\nThank you. We have received ${what} and our team will be in touch using this email address if there is a next step.\n\nRegards,\nNavagatha Tech Pvt. Ltd.\n`;
  return { subject: kind === "career" ? "We received your application | Navagatha Tech" : "We received your enquiry | Navagatha Tech", html, text };
}

export function loginCodeEmail(otp: string) {
  const code = escapeHtml(otp);
  return {
    subject: "Your Login OTP - Navagatha Tech",
    html: wrap("Login Verification", `<p>Your 6-digit verification code is:</p><p style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#0F172A">${code}</p><p>This code expires in 10 minutes and can only be used once.</p>`),
    text: `Your 6-digit verification code is: ${otp}\nIt expires in 10 minutes and can only be used once.\n`,
  };
}
