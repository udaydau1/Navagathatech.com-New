import { clientIp, GENERIC_ERROR, originAllowed, preflight, rateLimit, readBodyLimited, REJECTED, reply } from "@/lib/email/guard";
import { InputError, readEmail, readName, readString, requireConsent, subjectSafe } from "@/lib/email/validate";
import { verifyTurnstile } from "@/lib/email/turnstile";
import { mailConfigured, sendAcknowledgement, sendToTeam } from "@/lib/email/mail";
import { acknowledgementEmail, enquiryEmail } from "@/lib/email/templates";
import type { FormType } from "@/lib/email/config";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** The recipient is decided here, on the server, by form type. Nothing in the request can change it. */
const FORM_TYPE: FormType = "enquiry";
const LABELS = { project: "Software project", partnership: "Subcontracting / white-label partnership", resourcing: "Dedicated resources" } as const;
const MAX_BODY = 40 * 1024;

export function OPTIONS() {
  return preflight();
}

export async function POST(req: Request) {
  try {
    if (!originAllowed(req)) return reply(403, REJECTED);
    if (!(req.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) return reply(415, REJECTED);

    const ip = clientIp(req);
    const ipGate = await rateLimit("contact", ip);
    if (ipGate === "unavailable") return reply(503, GENERIC_ERROR);
    if (ipGate === "limited") return reply(429, "Too many requests. Please try again later.");

    const raw = await readBodyLimited(req, MAX_BODY);
    if (!raw) return reply(413, REJECTED);
    let body: Record<string, unknown>;
    try {
      const parsed = JSON.parse(raw.toString("utf8"));
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
      body = parsed;
    } catch {
      return reply(400, "The request is invalid.");
    }

    // Honeypot: real users never see or fill this. Pretend success so bots learn nothing.
    if (typeof body.website === "string" && body.website.trim() !== "") return reply(200, "Thank you. Your message has been sent.");

    const ts = await verifyTurnstile(body.turnstileToken, "contact", ip);
    if (ts === "unavailable") return reply(503, GENERIC_ERROR);
    if (ts !== "ok") return reply(400, "Verification failed. Please refresh and try again.");

    if (!mailConfigured()) {
      return reply(503, process.env.NODE_ENV === "production"
        ? GENERIC_ERROR
        : "Email delivery is not configured locally. Add RESEND_API_KEY to .env.local.");
    }

    const type = typeof body.inquiryType === "string" && Object.hasOwn(LABELS, body.inquiryType) ? (body.inquiryType as keyof typeof LABELS) : null;
    if (!type) throw new InputError("Choose a valid enquiry type.");
    requireConsent(body.consent);
    const name = readName(body.name);
    const email = readEmail(body.email);
    const company = readString(body.company, "Company", { max: 200 });
    const country = readString(body.country, "Country", { max: 100 });
    const subject = readString(body.subject, "Subject", { max: 160, required: true });
    const message = readString(body.message, "Message", { max: 10000, required: true, multiline: true });

    const perEmail = await rateLimit("contact", ip, email);
    if (perEmail === "unavailable") return reply(503, GENERIC_ERROR);
    if (perEmail === "limited") return reply(429, "Too many requests. Please try again later.");

    const consentAt = new Date().toISOString();
    const mail = enquiryEmail({ label: LABELS[type], name, email, company, country, subject, message, consentAt });
    const sent = await sendToTeam({
      formType: FORM_TYPE,
      replyTo: { address: email, name },
      subject: `[Website enquiry] ${LABELS[type]}: ${subjectSafe(subject)}`,
      ...mail,
    });
    if (!sent) return reply(502, GENERIC_ERROR);

    // Best effort; a failed acknowledgement must not turn a delivered enquiry into an error.
    const ack = acknowledgementEmail("enquiry", name);
    await sendAcknowledgement({ formType: FORM_TYPE, to: email, ...ack });

    return reply(200, "Thank you. Your message has been sent.");
  } catch (e) {
    if (e instanceof InputError) return reply(400, e.message);
    console.error("[contact] unexpected error");
    return reply(500, GENERIC_ERROR);
  }
}
