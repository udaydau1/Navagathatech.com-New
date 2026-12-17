/**
 * Fixed mail configuration. Addresses live here, on the server, and are NEVER
 * read from a request. The browser can only pick a form *type* by hitting a
 * specific route; the route hard-codes that type.
 */
export const MAIL_SENDERS = {
  enquiry: { address: "contact@navagathatech.com", name: "Navagatha Tech" },
  career: { address: "contact@navagathatech.com", name: "Navagatha Careers" },
} as const;

/** Sender identities used by the deployed Vercel acknowledgement messages. */
export const ACK_SENDERS = {
  enquiry: "contact@navagathatech.com",
  career: "no_reply@navagathatech.com",
} as const;

export const RECIPIENTS = {
  /** Job applications */
  career: "hr@navagathatech.com",
  /** Every other enquiry */
  enquiry: "info@navagathatech.com",
} as const;

/** Replies to automatic acknowledgements go to mailboxes that can receive them. */
export const ACK_REPLY_TO = {
  enquiry: "info@navagathatech.com",
  career: "hr@navagathatech.com",
} as const;

export type FormType = keyof typeof RECIPIENTS;

export const MAX_CV_BYTES = 5 * 1024 * 1024;
