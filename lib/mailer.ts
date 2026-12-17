import nodemailer from "nodemailer";

export interface MailAttachment {
    filename: string;
    content: Buffer;
    contentType?: string;
}

export interface SendMailOptions {
    fromName: string;
    fromAddress?: string;
    to: string[];
    replyTo?: string;
    subject: string;
    html: string;
    text?: string;
    attachments?: MailAttachment[];
}

export interface SendMailResult {
    ok: boolean;
    messageId?: string;
    notConfigured?: boolean;
    errorCode?: string;
}

const CONTROL_CHARS_RE = /[\r\n\0\x01-\x08\x0b\x0c\x0e-\x1f\x7f]/;

export function hasControlChars(value: string, allowNewlines = false): boolean {
    if (allowNewlines) {
        return /[\0\x01-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(value);
    }
    return CONTROL_CHARS_RE.test(value);
}

export function isValidEmailAddress(email: string): boolean {
    if (typeof email !== "string") return false;
    const trimmed = email.trim();
    if (!trimmed || trimmed.length > 254 || hasControlChars(trimmed)) {
        return false;
    }
    const parts = trimmed.split("@");
    if (parts.length !== 2) return false;
    const [local, domain] = parts;
    if (!local || local.length > 64 || !domain || domain.length > 253) {
        return false;
    }
    if (local.startsWith(".") || local.endsWith(".") || local.includes("..")) {
        return false;
    }
    if (domain.startsWith(".") || domain.endsWith(".") || domain.includes("..") || !domain.includes(".")) {
        return false;
    }
    return /^[^\s@<>()[\]\\,;:"']+$/.test(local) && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(domain);
}

const HTML_ENTITIES: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "`": "&#96;",
};

export function escapeHtml(value: string): string {
    return value.replace(/[&<>"'`]/g, (ch) => HTML_ENTITIES[ch]);
}

function sanitizeHeaderValue(value: string, label: string): string {
    const cleaned = value.trim();
    if (!cleaned || hasControlChars(cleaned)) {
        throw new Error(`Invalid ${label} header value.`);
    }
    return cleaned;
}

function formatSender(displayName: string, address: string): string {
    const safeAddress = sanitizeHeaderValue(address, "from");
    if (!isValidEmailAddress(safeAddress)) {
        throw new Error("Invalid sender email address.");
    }
    const safeDisplay = displayName.replace(/["<>\\\r\n\0]/g, "").trim();
    return safeDisplay ? `"${safeDisplay}" <${safeAddress}>` : safeAddress;
}

export function getSmtpConfig() {
    const user = process.env.SMTP_USER?.trim() || "";
    const pass = process.env.SMTP_PASS || "";
    const host = process.env.SMTP_HOST?.trim() || "smtp.zoho.in";
    const parsedPort = Number.parseInt(process.env.SMTP_PORT?.trim() || "465", 10);
    const port = Number.isFinite(parsedPort) && parsedPort > 0 && parsedPort <= 65535 ? parsedPort : 465;
    const secureEnv = process.env.SMTP_SECURE?.trim().toLowerCase();
    const secure = secureEnv === "true" ? true : secureEnv === "false" ? false : port === 465;
    const defaultFrom = process.env.SMTP_FROM?.trim() || user;
    const isPlaceholderPass = !pass || pass === "your-zoho-app-specific-password";

    return {
        configured: Boolean(user && !isPlaceholderPass && isValidEmailAddress(defaultFrom)),
        host,
        port,
        secure,
        user,
        pass,
        defaultFrom,
    };
}

export function isEmailConfigured(): boolean {
    return getSmtpConfig().configured;
}

export async function sendMail(options: SendMailOptions): Promise<SendMailResult> {
    const config = getSmtpConfig();
    if (!config.configured) {
        return { ok: false, notConfigured: true, errorCode: "SMTP_NOT_CONFIGURED" };
    }

    const fromAddress = options.fromAddress?.trim() || config.defaultFrom;
    if (!isValidEmailAddress(fromAddress)) {
        return { ok: false, errorCode: "DISALLOWED_SENDER_ADDRESS" };
    }
    const toList = options.to.map((addr) => sanitizeHeaderValue(addr, "to"));
    for (const addr of toList) {
        if (!isValidEmailAddress(addr)) {
            return { ok: false, errorCode: "INVALID_RECIPIENT" };
        }
    }

    let replyTo: string | undefined;
    if (options.replyTo) {
        const cleanedReply = sanitizeHeaderValue(options.replyTo, "replyTo");
        if (!isValidEmailAddress(cleanedReply)) {
            return { ok: false, errorCode: "INVALID_REPLY_TO" };
        }
        replyTo = cleanedReply;
    }

    const subject = sanitizeHeaderValue(options.subject, "subject");
    const from = formatSender(options.fromName, fromAddress);

    const attachments = options.attachments?.map((att) => ({
        filename: sanitizeHeaderValue(att.filename, "attachment filename").replace(/[/\\]/g, "_"),
        content: att.content,
        contentType: att.contentType,
    }));

    const transporter = nodemailer.createTransport({
        host: config.host,
        port: config.port,
        secure: config.secure,
        requireTLS: !config.secure,
        auth: {
            user: config.user,
            pass: config.pass,
        },
        tls: {
            minVersion: "TLSv1.2",
            rejectUnauthorized: true,
        },
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
    });

    try {
        const info = await transporter.sendMail({
            from,
            to: toList,
            replyTo,
            subject,
            html: options.html,
            text: options.text,
            attachments,
        });
        return { ok: true, messageId: info.messageId };
    } catch (error) {
        const code =
            error && typeof error === "object" && "code" in error && typeof error.code === "string"
                ? error.code
                : "SMTP_SEND_FAILED";
        const responseCode =
            error && typeof error === "object" && "responseCode" in error && typeof error.responseCode === "number"
                ? error.responseCode
                : undefined;
        console.error("SMTP delivery failed:", { code, responseCode, host: config.host, port: config.port });
        return { ok: false, errorCode: code };
    } finally {
        transporter.close();
    }
}
