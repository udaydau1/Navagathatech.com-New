import { Resend, type CreateEmailOptions } from "resend";
import { ACK_REPLY_TO, ACK_SENDERS, MAIL_SENDERS, RECIPIENTS, type FormType } from "./config";

export type Attachment = { name: string; mimeType: string; content: Buffer };
export type SendResult = { ok: true } | { ok: false; status: number; code?: string };

const PLACEHOLDER = /^(your-|replace-with|placeholder)/i;
let mailSendForTests: ((message: CreateEmailOptions) => Promise<void>) | null = null;
export function __setMailSendForTests(sender: ((message: CreateEmailOptions) => Promise<void>) | null) {
  mailSendForTests = sender;
}

function resendApiKey(): string | null {
  const key = process.env.RESEND_API_KEY?.trim();
  if (!key || PLACEHOLDER.test(key)) return null;
  return key;
}

export function mailConfigured(): boolean {
  return resendApiKey() !== null;
}

type Payload = {
  to: string;
  formType?: FormType;
  replyTo?: { address: string; name?: string };
  subject: string;
  html: string;
  text: string;
  attachments?: Attachment[];
  fromName?: string;
  fromAddress?: string;
};

async function post(p: Payload): Promise<SendResult> {
  const apiKey = resendApiKey();
  if (!apiKey) return { ok: false, status: 0, code: "NOT_CONFIGURED" };
  const formType = p.formType ?? "enquiry";
  const sender = MAIL_SENDERS[formType];
  const safeName = (p.fromName || sender.name).replace(/["<>\\\r\n\0]/g, "").trim();
  const fromAddress = p.fromAddress ?? sender.address;
  const message: CreateEmailOptions = {
    from: `${safeName} <${fromAddress}>`,
    to: p.to,
    ...(p.replyTo ? { replyTo: p.replyTo.address } : {}),
    subject: p.subject,
    html: p.html,
    text: p.text,
    ...(p.attachments?.length ? {
      attachments: p.attachments.map((attachment) => ({
        filename: attachment.name,
        content: attachment.content,
        contentType: attachment.mimeType,
      })),
    } : {}),
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    if (mailSendForTests) {
      await mailSendForTests(message);
      return { ok: true };
    }
    const { error } = await new Resend(apiKey).emails.send(message, { signal: controller.signal });
    if (!error) return { ok: true };
    console.error("[mail] send failed", { kind: formType, status: error.statusCode, code: error.name });
    return { ok: false, status: error.statusCode ?? 0, code: error.name };
  } catch (error) {
    const code = error && typeof error === "object" && "name" in error && typeof error.name === "string" ? error.name : "RESEND_SEND_FAILED";
    console.error("[mail] send failed", { kind: formType, status: 0, code });
    return { ok: false, status: 0, code };
  } finally {
    clearTimeout(timeout);
  }
}

/** Internal notification. Recipient is selected by the route type, never request data. */
export async function sendToTeam(args: {
  formType: FormType;
  replyTo: { address: string; name?: string };
  subject: string;
  html: string;
  text: string;
  attachments?: Attachment[];
}): Promise<boolean> {
  return (await post({ ...args, to: RECIPIENTS[args.formType] })).ok;
}

/** Fixed acknowledgement templates, sent to the validated visitor address. */
export async function sendAcknowledgement(args: { formType: FormType; to: string; subject: string; html: string; text: string }): Promise<boolean> {
  return (await post({ ...args, fromAddress: ACK_SENDERS[args.formType], replyTo: { address: ACK_REPLY_TO[args.formType] } })).ok;
}

/** Login code: only a validated company-domain address may receive it. */
export async function sendLoginCode(args: { to: string; subject: string; html: string; text: string }): Promise<boolean> {
  if (!/^[A-Za-z0-9._%+-]+@navagathatech\.com$/i.test(args.to)) return false;
  return (await post({ ...args, fromName: "Navagatha Auth" })).ok;
}
