# Email security: design, tests and remaining risks

## Request pipeline (contact and apply)

`Origin allow-list + Sec-Fetch-Site` → `Content-Type` → **per-IP rate limit** → bounded body read (cap enforced while streaming, `Content-Length` not trusted) → honeypot → **Turnstile siteverify** (hostname + action bound) → field validation/sanitising → consent → per-email rate limit → CV content inspection → send → acknowledgement.

* Recipient and sender are fixed by route (`career` → hr@ from `contact@navagathatech.com`; `enquiry` → info@ from `contact@navagathatech.com`). Application acknowledgements use the deployed sender `no_reply@navagathatech.com`. Team notification Reply-To is the validated visitor email. Acknowledgement Reply-To is the working HR or info mailbox. Fields named `to/from/cc/bcc` are never read.
* Email is validated with a strict regex and **rejected**, not "cleaned", if it holds CR/LF, commas, spaces or quotes.
* Single-line fields have CR/LF/tab, control, zero-width and bidi-override characters removed. Every value is HTML-escaped in a fixed template; no user value is placed in an attribute or link.
* CV: PDF or DOCX only, ≤ 5 MB. Type is detected from content: `%PDF-` + `%%EOF` (and no `/JavaScript`, `/JS`, `/Launch`, `/EmbeddedFile`), or a ZIP whose central directory has `[Content_Types].xml` and `word/document.xml` with no macros, embedded objects, executables or `..` paths. Client name, extension and MIME are ignored. The attachment name is regenerated (ASCII allow-list + random suffix + extension from the detected type). The file lives only in memory and goes straight to the Resend API: nothing is written to disk or a public path.
* Resend API key is server-only and sent by the SDK only to Resend's API. Outbound requests have a 15-second timeout.
* Errors are generic. Logs contain only operational Resend metadata (error code and status): no API key, address or message text.
* CORS: no `Access-Control-Allow-*` header is ever sent; cross-origin POSTs fail the origin check; `OPTIONS` returns an empty 204.
* Headers (`next.config.ts`): HSTS (2 years, preload), CSP (adds only Cloudflare Turnstile hosts, `object-src 'none'`, `upgrade-insecure-requests`), nosniff, X-Frame-Options, COOP, CORP, Referrer-Policy, Permissions-Policy. API responses are `Cache-Control: no-store`. HTTPS is enforced by Vercel plus HSTS.

## Tests

`npm test` runs `tests/email-security.test.ts` (46 tests including the pre-existing ones). Mail and Turnstile are mocked; no real email is sent. Attack cases covered:

| Attack | Expected |
|---|---|
| `a@b.com\r\nBcc: evil@x.com`, `%0d%0a`, comma/semicolon lists, quoted, `a@b..com` | 400, nothing sent |
| CR/LF in subject, company, job title | stripped; no CR/LF in subject |
| `<script>`, `<img onerror>`, `javascript:` links in any field | escaped in HTML; name field rejects markup/URLs |
| Extra `to/from/cc/bcc/recipient/formType/replyTo` fields | ignored; recipient stays fixed |
| Apply form with `formType=enquiry`/`to=…` | still goes to hr@ only |
| Wrong/missing Origin, `evil.com.www…`, `null`, cross-site fetch metadata | 403 |
| Preflight | 204 with no CORS headers |
| Wrong content-type | 415 |
| Honeypot filled | fake 200, nothing sent, Turnstile not called |
| Missing / failed / wrong-host / wrong-action / replayed-style Turnstile token, Turnstile outage | 400 / 503, nothing sent |
| Consent missing | 400 |
| Rate-limited, limiter down | 429 / 503 (fail closed) |
| Oversized JSON or multipart body, 7 MB upload | 413 |
| `inquiryType=__proto__/constructor/toString` | 400 |
| `.exe` renamed `.pdf`, ELF, legacy `.doc`, xlsx/jar posing as docx, macro docx, embedded OLE, `../` zip entry, PDF with JS/Launch, truncated PDF, empty file, >5 MB | rejected |
| Filenames `../../etc/passwd.pdf`, CRLF names, RLO tricks, 500-char names | sanitised to `[A-Za-z0-9_-]+.ext` |
| Missing Resend API key | local setup error; no outbound request |
| Resend API failure | 502 generic; response and logs contain no key, email, name or message |
| Acknowledgement failure | enquiry still reported as sent |

Mutation check: disabling `escapeHtml` makes 3 of these tests fail.

Manual tests to run on staging: real Resend sends with SPF/DKIM/DMARC "pass" in the receiving mail headers; submit with Turnstile blocked in the browser; submit twice with one token; 11 rapid submissions from one IP (expect 429); upload a 4 MB PDF and a 4.8 MB PDF (see risk 1); curl a POST from another origin.

## Remaining risks (OWASP Top 10:2021)

| # | Risk | OWASP | Mitigation / action |
|---|---|---|---|
| 1 | **Vercel limits a serverless request body to about 4.5 MB.** A 5 MB CV (more with multipart overhead) is stopped by Vercel with 413 before the code runs. The UI shows a "under 4 MB" message on 413. | A04 Insecure Design | Either accept ~4 MB, or move uploads to a direct-to-storage flow (more moving parts, and then a private bucket is required). |
| 2 | CVs are not virus-scanned. Content checks are structural and best-effort (a PDF can hide `/JavaScript` inside compressed object streams). HR opens the file in a mail client. | A04, A08 | Enable attachment scanning on the HR mailbox (Zoho/Google/Microsoft) and tell HR to preview in a sandboxed viewer. |
| 3 | CSP still allows `'unsafe-inline'` scripts (pre-existing, needed by Next.js inline scripts). Turnstile hosts added. | A05 Misconfiguration | Move to a nonce-based CSP later. |
| 4 | The acknowledgement mail goes to whatever address a visitor types, so the form could be abused to send mail to third parties. Limited by Turnstile, per-IP (10/h) and per-email limits, fixed text and a restricted name field. | A04 | Remove the acknowledgement if abuse appears. |
| 5 | If Upstash is down, forms fail closed (503). Shared-NAT users may hit per-IP limits. | A05 | Monitor Upstash; tune limits in `lib/email/guard.ts` and `lib/rate-limit.ts`. |
| 6 | Personal data (CVs) sits in the HR mailbox and may appear in Resend logs. The privacy notice does not state retention periods. | A02 Cryptographic Failures / data exposure | Decide retention (e.g. delete rejected CVs after N months), restrict mailbox access with MFA, have counsel review the notice and Resend's DPA/transfer terms. |
| 7 | Client IP comes from `x-vercel-forwarded-for` / `x-real-ip`. Correct on Vercel only; behind another proxy it can be spoofed. | A01 / A05 | Re-check if you ever move host. |
| 8 | Dependencies (`next`, `@upstash/*`) and the Cloudflare script are third-party code. | A06 Vulnerable Components | `npm audit`, Dependabot; Turnstile loaded only from `challenges.cloudflare.com` (no SRI possible; by design). |
| 9 | No central alerting: failures are only in Vercel logs (`[mail] send failed`). | A09 Logging/Monitoring | Add a Vercel log drain alert on that string and on 429 spikes. |
| 10 | SPF/DKIM/DMARC misconfiguration would send mail to spam or allow spoofing. | A05 | Check Resend's domain authentication guidance; move DMARC to `reject` after monitoring. |
| 11 | Out of scope of this change and not reviewed: admin login (JWT/OTP), `/api/auth/*`, `/api/admin/*`. The OTP route keeps its previous logic and rate limit but has no Turnstile. | A01, A07 | Review separately. |
| 12 | Leftovers: `lib/resume.ts` (old, now unused), `app/contact/ContactPageContent.tsx` (old unused form that posts the old payload and would be rejected), and `DNS_SETUP_GUIDE.md`, `DOMAIN_VERIFICATION_REQUIRED.md`, `EMAIL_TEST_RESULTS.md` (Resend-era docs). | n/a | Delete when convenient; left untouched on purpose. |
| 13 | Injection into the **mail client**: a visitor can still write misleading plain text (e.g. a phishing URL in the message). It is escaped and shown as text, not a link. | A03 Injection | Staff awareness. |

Coverage summary: A01 origin + fixed recipients; A02 Resend key in server secret, HTTPS/HSTS; A03 validation + escaping + header-injection rejection; A04 Turnstile, honeypot, rate limits, size caps, consent; A05 headers and fail-closed config; A06 see risk 8; A07 not changed; A08 CV inspection (risk 2); A09 generic errors, no PII in logs (risk 9); A10 no user-controlled URL is fetched.
