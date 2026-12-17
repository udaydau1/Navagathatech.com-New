import { clientIp, GENERIC_ERROR, originAllowed, preflight, rateLimit, readBodyLimited, REJECTED, reply } from "@/lib/email/guard";
import { InputError, readEmail, readName, readPhone, readString, requireConsent, subjectSafe } from "@/lib/email/validate";
import { verifyTurnstile } from "@/lib/email/turnstile";
import { mailConfigured, sendAcknowledgement, sendToTeam } from "@/lib/email/mail";
import { acknowledgementEmail, applicationEmail } from "@/lib/email/templates";
import { CV_MIME, CvError, inspectCv, safeCvFilename } from "@/lib/email/cv";
import { MAX_CV_BYTES, type FormType } from "@/lib/email/config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Job applications always go to the HR mailbox. Decided here, never by the request. */
const FORM_TYPE: FormType = "career";
const MAX_BODY = MAX_CV_BYTES + 256 * 1024; // CV + text fields + multipart overhead

export function OPTIONS() {
  return preflight();
}

export async function POST(req: Request) {
  try {
    if (!originAllowed(req)) return reply(403, REJECTED);
    const contentType = req.headers.get("content-type") || "";
    if (!contentType.toLowerCase().startsWith("multipart/form-data")) return reply(415, REJECTED);

    const ip = clientIp(req);
    const ipGate = await rateLimit("apply", ip);
    if (ipGate === "unavailable") return reply(503, GENERIC_ERROR);
    if (ipGate === "limited") return reply(429, "Too many requests. Please try again later.");

    const raw = await readBodyLimited(req, MAX_BODY);
    if (!raw) return reply(413, "The file is too large. Please upload a PDF or DOCX of 5 MB or less.");

    let form: FormData;
    try {
      form = await new Request("http://internal/", { method: "POST", headers: { "content-type": contentType }, body: new Uint8Array(raw) }).formData();
    } catch {
      return reply(400, "The request is invalid.");
    }

    // Honeypot
    const trap = form.get("website");
    if (typeof trap === "string" && trap.trim() !== "") return reply(200, "Thank you. Your application has been sent.");

    const ts = await verifyTurnstile(form.get("turnstileToken"), "apply", ip);
    if (ts === "unavailable") return reply(503, GENERIC_ERROR);
    if (ts !== "ok") return reply(400, "Verification failed. Please refresh and try again.");

    if (!mailConfigured()) {
      return reply(503, process.env.NODE_ENV === "production"
        ? GENERIC_ERROR
        : "Email delivery is not configured locally. Add RESEND_API_KEY to .env.local.");
    }

    requireConsent(form.get("consent"));
    const name = readName(form.get("name"));
    const email = readEmail(form.get("email"));
    const phone = readPhone(form.get("phone"));
    const experience = readString(form.get("experience"), "Experience", { max: 100, required: true });
    const message = readString(form.get("message"), "Message", { max: 5000, multiline: true });
    const jobTitle = readString(form.get("jobTitle"), "Job title", { max: 160, required: true });

    const file = form.get("resume");
    if (!(file instanceof File)) throw new InputError("Please attach your CV.");
    if (file.size > MAX_CV_BYTES) return reply(400, "The file is too large. Please upload a PDF or DOCX of 5 MB or less.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    let kind;
    try {
      kind = inspectCv(bytes);
    } catch (e) {
      if (e instanceof CvError) return reply(400, "Please upload a valid PDF or DOCX file of 5 MB or less.");
      throw e;
    }

    const perEmail = await rateLimit("apply", ip, email);
    if (perEmail === "unavailable") return reply(503, GENERIC_ERROR);
    if (perEmail === "limited") return reply(429, "Too many requests. Please try again later.");

    // Held in memory only and passed to the mail API; never written to disk or a public path.
    const filename = safeCvFilename(file.name, kind);
    const mail = applicationEmail({ jobTitle, name, email, phone, experience, message, attachment: filename, consentAt: new Date().toISOString() });
    const sent = await sendToTeam({
      formType: FORM_TYPE,
      replyTo: { address: email, name },
      subject: `[Job application] ${subjectSafe(jobTitle, 80)} - ${subjectSafe(name, 60)}`,
      ...mail,
      attachments: [{ name: filename, mimeType: CV_MIME[kind], content: Buffer.from(bytes) }],
    });
    if (!sent) return reply(502, GENERIC_ERROR);

    await sendAcknowledgement({ formType: FORM_TYPE, to: email, ...acknowledgementEmail("career", name) });
    return reply(200, "Thank you. Your application has been sent.");
  } catch (e) {
    if (e instanceof InputError) return reply(400, e.message);
    console.error("[apply] unexpected error");
    return reply(500, GENERIC_ERROR);
  }
}
