/** Server-side validation / sanitising for every field that ends up in an email. */

export class InputError extends Error {}

// Control chars except \t \n; bidi overrides; zero-width / BOM chars.
const STRIP_COMMON = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]/g;

export function singleLine(value: string): string {
  return value.normalize("NFC").replace(STRIP_COMMON, "").replace(/[\r\n\t\u2028\u2029]+/g, " ").replace(/\s{2,}/g, " ").trim();
}

export function multiLine(value: string): string {
  return value
    .normalize("NFC")
    .replace(STRIP_COMMON, "")
    .replace(/\u2028|\u2029/g, "\n")
    .replace(/\r\n?/g, "\n")
    .replace(/\n{4,}/g, "\n\n\n")
    .trim();
}

const HTML_ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "`": "&#96;" };
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"'`]/g, (c) => HTML_ENTITIES[c]);
}

export function readString(
  raw: unknown,
  label: string,
  opts: { max: number; min?: number; required?: boolean; multiline?: boolean },
): string {
  if (raw === undefined || raw === null || raw === "") {
    if (opts.required) throw new InputError(`${label} is required.`);
    return "";
  }
  if (typeof raw !== "string") throw new InputError(`${label} is invalid.`);
  // Reject oversized input *before* doing any work on it.
  if (raw.length > opts.max * 4) throw new InputError(`${label} is too long.`);
  const text = opts.multiline ? multiLine(raw) : singleLine(raw);
  if (opts.required && !text) throw new InputError(`${label} is required.`);
  if (text.length > opts.max) throw new InputError(`${label} is too long.`);
  if (opts.min && text.length < opts.min) throw new InputError(`${label} is too short.`);
  return text;
}

const EMAIL_RE =
  /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function readEmail(raw: unknown): string {
  // Do not sanitise-then-accept: "a@b.com\r\nBcc: x@y.com" must fail, not be "cleaned".
  if (typeof raw !== "string") throw new InputError("Email is required.");
  const email = raw.trim();
  if (!email) throw new InputError("Email is required.");
  if (email.length > 254 || !EMAIL_RE.test(email) || email.includes("..") || email.split("@")[0].length > 64 || email.startsWith(".") || email.split("@")[0].endsWith(".")) {
    throw new InputError("Enter a valid email address.");
  }
  return email.toLowerCase();
}

const NAME_RE = /^[\p{L}\p{M}][\p{L}\p{M}\p{N} .,'\u2019()-]*$/u;
export function readName(raw: unknown): string {
  const name = readString(raw, "Name", { max: 100, min: 2, required: true });
  if (!NAME_RE.test(name)) throw new InputError("Name contains characters that are not allowed.");
  return name;
}

const PHONE_RE = /^\+?[0-9][0-9 ()./-]{5,24}$/;
export function readPhone(raw: unknown): string {
  const phone = readString(raw, "Phone", { max: 25, required: true });
  if (!PHONE_RE.test(phone)) throw new InputError("Enter a valid phone number.");
  return phone;
}

export function requireConsent(raw: unknown): void {
  if (raw !== true && raw !== "true" && raw !== "on") throw new InputError("Please accept the privacy notice to continue.");
}

/** Keeps a user-supplied value usable in an email *subject*. */
export function subjectSafe(value: string, max = 120): string {
  const clean = singleLine(value);
  return clean.length > max ? `${clean.slice(0, max - 1)}\u2026` : clean;
}
