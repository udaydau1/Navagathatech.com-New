import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";
import { deflateRawSync } from "node:zlib";

process.env.RESEND_API_KEY = "re_test-key-only-for-mocked-tests";
process.env.TURNSTILE_SECRET_KEY = "ts-secret";
process.env.JWT_SECRET = "a".repeat(32);
process.env.OTP_HMAC_SECRET = "b".repeat(32);

import { InputError, escapeHtml, readEmail, readName, readPhone, readString, subjectSafe } from "../lib/email/validate";
import { inspectCv, safeCvFilename, CvError } from "../lib/email/cv";
import { RECIPIENTS } from "../lib/email/config";
import { __setMailSendForTests, mailConfigured } from "../lib/email/mail";
import { __setLimiterForTests, originAllowed } from "../lib/email/guard";
import { verifyTurnstile } from "../lib/email/turnstile";
import { POST as contactPOST, OPTIONS as contactOPTIONS } from "../app/api/contact/route";
import { POST as applyPOST } from "../app/api/apply/route";

// ---------- helpers ----------
type Call = { url: string; init: RequestInit };
let calls: Call[] = [];
let turnstile: { success: boolean; hostname?: string; action?: string } = { success: true, hostname: "www.navagathatech.com" };
let resendFails = false;
let messages: Record<string, unknown>[] = [];
const realFetch = globalThis.fetch;
const logs: string[] = [];
const realErr = console.error;

beforeEach(() => {
  calls = [];
  turnstile = { success: true, hostname: "www.navagathatech.com" };
  resendFails = false;
  messages = [];
  __setMailSendForTests(async (message) => {
    if (resendFails) throw new Error("mock Resend failure");
    messages.push(message as unknown as Record<string, unknown>);
  });
  logs.length = 0;
  console.error = (...a: unknown[]) => logs.push(JSON.stringify(a));
  __setLimiterForTests(async () => "ok");
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const u = String(url);
    calls.push({ url: u, init: init ?? {} });
    if (u.includes("siteverify")) {
      const p = new URLSearchParams(String(init?.body));
      return Response.json(p.get("response") === "bad" ? { success: false } : { ...turnstile, action: turnstile.action ?? (lastAction || "contact") });
    }
    return Response.json({ success: true });
  }) as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  __setMailSendForTests(null);
  console.error = realErr;
  __setLimiterForTests(null);
});
let lastAction = "contact";

const mailCalls = () => messages;
const sentBody = (i = 0) => {
  const m = messages[i];
  const fromValue = m.from as string;
  const from = { address: fromValue.match(/<([^<>]+)>$/)?.[1] || fromValue, name: fromValue.match(/^([^<]+)</)?.[1]?.trim() || "" };
  const to = (Array.isArray(m.to) ? m.to : [m.to]) as string[];
  const reply = (Array.isArray(m.replyTo) ? m.replyTo[0] : m.replyTo) as string | undefined;
  const atts = m.attachments as Array<{ filename: string; content: Buffer; contentType?: string }> | undefined;
  return {
    from,
    to: to.map((address) => ({ email_address: { address } })),
    reply_to: reply ? [{ address: reply }] : [],
    subject: m.subject,
    htmlbody: m.html as string,
    textbody: m.text as string,
    attachments: atts?.map((a) => ({ name: a.filename, mime_type: a.contentType, content: Buffer.isBuffer(a.content) ? a.content.toString("base64") : String(a.content) })),
  };
};

const goodJson = {
  inquiryType: "project", name: "Asha Rao", email: "asha@example.com", company: "Acme", country: "India",
  subject: "Need an app", message: "We want to build a mobile app for our logistics team soon.",
  consent: true, website: "", turnstileToken: "good-token-123456",
};
function contactReq(body: unknown, headers: Record<string, string> = {}) {
  return new Request("https://www.navagathatech.com/api/contact", {
    method: "POST",
    headers: { "content-type": "application/json", origin: "https://www.navagathatech.com", ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

// minimal valid PDF / DOCX builders
const pdf = (extra = "") => Buffer.from(`%PDF-1.4\n1 0 obj<<>>endobj\n${extra}\ntrailer<<>>\n%%EOF\n`);
function zip(entries: Record<string, string>): Buffer {
  const locals: Buffer[] = []; const central: Buffer[] = []; let off = 0;
  for (const [name, data] of Object.entries(entries)) {
    const nb = Buffer.from(name); const raw = Buffer.from(data); const comp = deflateRawSync(raw);
    const lh = Buffer.alloc(30); lh.writeUInt32LE(0x04034b50, 0); lh.writeUInt16LE(20, 4); lh.writeUInt16LE(8, 8);
    lh.writeUInt32LE(comp.length, 18); lh.writeUInt32LE(raw.length, 22); lh.writeUInt16LE(nb.length, 26);
    const local = Buffer.concat([lh, nb, comp]); locals.push(local);
    const ch = Buffer.alloc(46); ch.writeUInt32LE(0x02014b50, 0); ch.writeUInt16LE(20, 4); ch.writeUInt16LE(20, 6); ch.writeUInt16LE(8, 10);
    ch.writeUInt32LE(comp.length, 20); ch.writeUInt32LE(raw.length, 24); ch.writeUInt16LE(nb.length, 28); ch.writeUInt32LE(off, 42);
    central.push(Buffer.concat([ch, nb])); off += local.length;
  }
  const cd = Buffer.concat(central); const eo = Buffer.alloc(22);
  eo.writeUInt32LE(0x06054b50, 0); eo.writeUInt16LE(central.length, 8); eo.writeUInt16LE(central.length, 10); eo.writeUInt32LE(cd.length, 12); eo.writeUInt32LE(off, 16);
  return Buffer.concat([...locals, cd, eo]);
}
const docx = (extra: Record<string, string> = {}) => zip({ "[Content_Types].xml": "<x/>", "word/document.xml": "<w/>", ...extra });

function applyReq(fields: Record<string, string>, file?: { name: string; data: Buffer; type?: string }, headers: Record<string, string> = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  if (file) fd.set("resume", new File([new Uint8Array(file.data)], file.name, { type: file.type ?? "application/pdf" }));
  return new Request("https://www.navagathatech.com/api/apply", { method: "POST", headers: { origin: "https://www.navagathatech.com", ...headers }, body: fd });
}
const goodApply = { name: "Ravi Kumar", email: "ravi@example.com", phone: "+91 98765 43210", experience: "5 years", message: "Hello", jobTitle: "Backend Engineer", consent: "true", website: "", turnstileToken: "good-token-123456" };

// ---------- validation ----------
describe("validation", () => {
  test("rejects CRLF header injection in email", () => {
    for (const bad of ["a@b.com\r\nBcc: evil@x.com", "a@b.com\nBcc:evil@x.com", "a@b.com%0d%0aBcc:x@y.com", "a@b.com,evil@x.com", "a@b.com;c@d.com", "\"a b\"@c.com", "a@b..com", ".a@b.com", "a@b", "a b@c.com", "<a@b.com>"]) {
      assert.throws(() => readEmail(bad), InputError, bad);
    }
    assert.equal(readEmail("  Asha.Rao+tag@Example.COM "), "asha.rao+tag@example.com");
  });
  test("single-line fields cannot carry line breaks or bidi/zero-width tricks", () => {
    const v = readString("Hello\r\nBcc: x@y.com‮evil​", "Subject", { max: 160 });
    assert.ok(!/[\r\n‮​]/.test(v));
    assert.ok(!/[\r\n]/.test(subjectSafe("x\r\nSubject: spoof")));
  });
  test("length limits enforced, huge input rejected early", () => {
    assert.throws(() => readString("a".repeat(161), "Subject", { max: 160 }), InputError);
    assert.throws(() => readString("a".repeat(1_000_000), "Message", { max: 10000, multiline: true }), InputError);
  });
  test("non-string and object values rejected (type confusion / NoSQL-style)", () => {
    assert.throws(() => readString({ $ne: 1 }, "Name", { max: 10, required: true }), InputError);
    assert.throws(() => readString(["a"], "Name", { max: 10, required: true }), InputError);
    assert.throws(() => readEmail({ toString: () => "a@b.com" }), InputError);
  });
  test("name charset blocks markup and URLs", () => {
    for (const bad of ["<script>alert(1)</script>", "Bob http://evil.com", "a@b.com", "Bob\"><img src=x>"]) assert.throws(() => readName(bad), InputError, bad);
    assert.equal(readName("José O’Brien-Smith"), "José O’Brien-Smith");
  });
  test("phone", () => {
    assert.throws(() => readPhone("<b>1</b>"), InputError);
    assert.equal(readPhone("+91 98765 43210"), "+91 98765 43210");
  });
  test("escapeHtml neutralises markup", () => {
    assert.equal(escapeHtml(`<img src=x onerror="a()">'\``), "&lt;img src=x onerror=&quot;a()&quot;&gt;&#39;&#96;");
  });
});

// ---------- CV inspection ----------
describe("CV upload checks", () => {
  test("accepts real PDF and DOCX", () => {
    assert.equal(inspectCv(pdf()), "pdf");
    assert.equal(inspectCv(docx()), "docx");
  });
  test("rejects executables renamed to .pdf/.docx", () => {
    assert.throws(() => inspectCv(Buffer.from("MZ\x90\x00PE\x00\x00 malware")), CvError);
    assert.throws(() => inspectCv(Buffer.from("\x7fELF....")), CvError);
  });
  test("rejects empty, oversized and legacy .doc", () => {
    assert.throws(() => inspectCv(Buffer.alloc(0)), CvError);
    assert.throws(() => inspectCv(Buffer.concat([pdf(), Buffer.alloc(5 * 1024 * 1024)])), CvError);
    assert.throws(() => inspectCv(Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 0, 0, 0, 0])), CvError);
  });
  test("rejects arbitrary zip / xlsx / jar posing as docx", () => {
    assert.throws(() => inspectCv(zip({ "evil.exe": "MZ" })), CvError);
    assert.throws(() => inspectCv(zip({ "[Content_Types].xml": "<x/>", "xl/workbook.xml": "<x/>" })), CvError);
  });
  test("rejects macro-enabled, embedded-object and traversal docx", () => {
    assert.throws(() => inspectCv(docx({ "word/vbaProject.bin": "x" })), CvError);
    assert.throws(() => inspectCv(docx({ "word/embeddings/oleObject1.bin": "x" })), CvError);
    assert.throws(() => inspectCv(docx({ "../../evil.sh": "x" })), CvError);
  });
  test("rejects PDF with JavaScript/Launch actions and truncated PDFs", () => {
    assert.throws(() => inspectCv(pdf("/OpenAction<</S/JavaScript/JS(app.alert(1))>>")), CvError);
    assert.throws(() => inspectCv(pdf("/Launch")), CvError);
    assert.throws(() => inspectCv(Buffer.from("%PDF-1.4 no end marker")), CvError);
  });
  test("polyglot: PDF header followed by HTML is not treated as docx/other", () => {
    assert.equal(inspectCv(pdf("<html><script>alert(1)</script></html>")), "pdf"); // still attached as application/pdf, never rendered
  });
  test("filename sanitising", () => {
    for (const evil of ["../../etc/passwd.pdf", "..\\..\\win.ini", "cv\r\nContent-Type: text/html.pdf", "<script>.pdf", "résumé‮fdp.exe", "", "a".repeat(500) + ".pdf"]) {
      const n = safeCvFilename(evil, "pdf");
      assert.match(n, /^[A-Za-z0-9_-]{1,70}\.pdf$/, n);
    }
    assert.match(safeCvFilename("x.exe", "docx"), /\.docx$/); // extension forced from detected type
  });
});

// ---------- config / secrets ----------
describe("config", () => {
  test("fixed internal team recipients remain server-controlled", () => {
    assert.equal(RECIPIENTS.enquiry, "info@navagathatech.com");
    assert.equal(RECIPIENTS.career, "hr@navagathatech.com");
  });
  test("Resend is not configured without a server API key", () => {
    const saved = process.env.RESEND_API_KEY;
    try {
      delete process.env.RESEND_API_KEY;
      assert.equal(mailConfigured(), false);
      process.env.RESEND_API_KEY = "your-resend-api-key";
      assert.equal(mailConfigured(), false);
    } finally {
      process.env.RESEND_API_KEY = saved;
    }
  });
});

// ---------- origin ----------
describe("origin / CORS", () => {
  const mk = (h: Record<string, string>) => new Request("https://www.navagathatech.com/api/contact", { method: "POST", headers: h });
  test("allows own origins only", () => {
    assert.ok(originAllowed(mk({ origin: "https://www.navagathatech.com" })));
    for (const o of ["https://evil.com", "https://www.navagathatech.com.evil.com", "http://www.navagathatech.com", "null", "https://navagathatech.com@evil.com"]) assert.ok(!originAllowed(mk({ origin: o })), o);
    assert.ok(!originAllowed(mk({})));
    assert.ok(!originAllowed(mk({ origin: "https://www.navagathatech.com", "sec-fetch-site": "cross-site" })));
  });
  test("preflight never grants CORS", () => {
    const r = contactOPTIONS();
    assert.equal(r.status, 204);
    assert.equal(r.headers.get("access-control-allow-origin"), null);
  });
});

// ---------- turnstile ----------
describe("turnstile", () => {
  test("ok / failed / wrong host / wrong action / missing token / outage", async () => {
    assert.equal(await verifyTurnstile("good-token-123456", "contact"), "ok");
    assert.equal(await verifyTurnstile("bad", "contact"), "failed");
    assert.equal(await verifyTurnstile(undefined, "contact"), "failed");
    assert.equal(await verifyTurnstile("x".repeat(3000), "contact"), "failed");
    turnstile = { success: true, hostname: "evil.com" };
    assert.equal(await verifyTurnstile("good-token-123456", "contact"), "failed");
    turnstile = { success: true, hostname: "www.navagathatech.com", action: "apply" };
    assert.equal(await verifyTurnstile("good-token-123456", "contact"), "failed"); // token from another form
    globalThis.fetch = (async () => { throw new Error("down"); }) as typeof fetch;
    assert.equal(await verifyTurnstile("good-token-123456", "contact"), "unavailable");
  });
});

// ---------- contact route ----------
describe("POST /api/contact", () => {
  test("happy path: Vercel Resend routing uses the deployed From and fixed To", async () => {
    const res = await contactPOST(contactReq(goodJson));
    assert.equal(res.status, 200);
    const [team, ack] = [sentBody(0), sentBody(1)];
    assert.equal(team.from.address, "contact@navagathatech.com");
    assert.deepEqual(team.to.map((t: { email_address: { address: string } }) => t.email_address.address), ["info@navagathatech.com"]);
    assert.equal(team.reply_to[0].address, "asha@example.com");
    assert.equal(ack.to[0].email_address.address, "asha@example.com");
    assert.equal(ack.from.address, "contact@navagathatech.com");
    assert.ok(!JSON.stringify(team).includes("re_test-key"));
  });
  test("missing Resend API key returns a precise local setup error and sends nothing", async () => {
    const saved = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    try {
      const res = await contactPOST(contactReq(goodJson));
      assert.equal(res.status, 503);
      assert.match(await res.text(), /RESEND_API_KEY to \.env\.local/);
      assert.equal(mailCalls().length, 0);
    } finally {
      process.env.RESEND_API_KEY = saved;
    }
  });
  test("browser-supplied to/from/cc/bcc/replyTo are ignored", async () => {
    await contactPOST(contactReq({ ...goodJson, to: "victim@x.com", from: "ceo@navagathatech.com", cc: "a@b.com", bcc: "c@d.com", replyTo: "z@z.com", recipient: "hr@navagathatech.com", formType: "career" }));
    const b = sentBody(0);
    assert.deepEqual(b.to.map((t: { email_address: { address: string } }) => t.email_address.address), ["info@navagathatech.com"]);
    assert.equal(b.from.address, "contact@navagathatech.com");
    assert.equal(b.reply_to[0].address, "asha@example.com");
    assert.ok(!("cc" in b) && !("bcc" in b));
  });
  test("HTML injection is escaped in the HTML body", async () => {
    await contactPOST(contactReq({ ...goodJson, company: `<script>alert(1)</script>`, message: `<img src=x onerror=alert(1)> http://evil.com <a href="javascript:1">x</a>` }));
    const html = sentBody(0).htmlbody as string;
    assert.ok(!/<script|<img|<a href/i.test(html));
    assert.ok(html.includes("&lt;img src=x onerror=alert(1)&gt;"));
  });
  test("subject header injection: no CR/LF reaches the subject", async () => {
    await contactPOST(contactReq({ ...goodJson, subject: "Hi\r\nBcc: evil@x.com\r\nSubject: pwned" }));
    const s = sentBody(0).subject as string;
    assert.ok(!/[\r\n]/.test(s));
  });
  test("email with CRLF is rejected, nothing sent", async () => {
    const res = await contactPOST(contactReq({ ...goodJson, email: "a@b.com\r\nBcc: evil@x.com" }));
    assert.equal(res.status, 400);
    assert.equal(mailCalls().length, 0);
  });
  test("cross-origin, missing origin, wrong content-type rejected before any work", async () => {
    assert.equal((await contactPOST(contactReq(goodJson, { origin: "https://evil.com" }))).status, 403);
    const noOrigin = new Request("https://www.navagathatech.com/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(goodJson) });
    assert.equal((await contactPOST(noOrigin)).status, 403);
    assert.equal((await contactPOST(contactReq(goodJson, { "content-type": "text/plain" }))).status, 415);
    assert.equal(calls.length, 0);
  });
  test("honeypot: fake success, nothing sent, Turnstile not even called", async () => {
    const res = await contactPOST(contactReq({ ...goodJson, website: "http://spam.example" }));
    assert.equal(res.status, 200);
    assert.equal(calls.length, 0);
  });
  test("missing / invalid Turnstile token is rejected", async () => {
    assert.equal((await contactPOST(contactReq({ ...goodJson, turnstileToken: undefined }))).status, 400);
    assert.equal((await contactPOST(contactReq({ ...goodJson, turnstileToken: "bad" }))).status, 400);
    assert.equal(mailCalls().length, 0);
  });
  test("consent is mandatory", async () => {
    assert.equal((await contactPOST(contactReq({ ...goodJson, consent: false }))).status, 400);
    assert.equal((await contactPOST(contactReq({ ...goodJson, consent: undefined }))).status, 400);
  });
  test("rate limit returns 429 and sends nothing; limiter outage fails closed", async () => {
    __setLimiterForTests(async () => "limited");
    assert.equal((await contactPOST(contactReq(goodJson))).status, 429);
    __setLimiterForTests(async () => "unavailable");
    assert.equal((await contactPOST(contactReq(goodJson))).status, 503);
    assert.equal(calls.length, 0);
  });
  test("oversized body rejected (413); malformed / non-object JSON rejected", async () => {
    assert.equal((await contactPOST(contactReq({ ...goodJson, message: "a".repeat(100_000) }))).status, 413);
    assert.equal((await contactPOST(contactReq("{not json"))).status, 400);
    assert.equal((await contactPOST(contactReq("[1,2]"))).status, 400);
  });
  test("prototype-pollution style keys cannot pick an enquiry type", async () => {
    for (const t of ["__proto__", "constructor", "toString"]) assert.equal((await contactPOST(contactReq({ ...goodJson, inquiryType: t }))).status, 400);
  });
  test("mail API failure => generic error, no secrets or personal data in logs or response", async () => {
    resendFails = true;
    const res = await contactPOST(contactReq(goodJson));
    assert.equal(res.status, 502);
    const text = JSON.stringify(await res.json()) + logs.join("");
    for (const secret of ["re_test-key", "asha@example.com", "Asha", "logistics"]) assert.ok(!text.includes(secret), secret);
  });
  test("a failed acknowledgement does not fail the request", async () => {
    let n = 0;
    __setMailSendForTests(async (message) => { if (++n === 2) throw new Error("mock Resend failure"); messages.push(message as unknown as Record<string, unknown>); });
    assert.equal((await contactPOST(contactReq(goodJson))).status, 200);
  });
});

// ---------- apply route ----------
describe("POST /api/apply", () => {
  beforeEach(() => { lastAction = "apply"; });
  afterEach(() => { lastAction = "contact"; });

  test("happy path: To=hr@, From=Vercel sender, Reply-To=candidate, attachment forced to real type", async () => {
    const res = await applyPOST(applyReq(goodApply, { name: "../../cv.exe", data: pdf(), type: "application/x-msdownload" }));
    assert.equal(res.status, 200);
    const b = sentBody(0);
    assert.deepEqual(b.to.map((t: { email_address: { address: string } }) => t.email_address.address), ["hr@navagathatech.com"]);
    assert.equal(b.from.address, "contact@navagathatech.com");
    assert.equal(b.reply_to[0].address, "ravi@example.com");
    const attachments = b.attachments!;
    assert.equal(attachments[0].mime_type, "application/pdf");
    assert.match(attachments[0].name, /^cv-[0-9a-f]{8}\.pdf$/);
    assert.equal(Buffer.from(attachments[0].content, "base64").toString().startsWith("%PDF-"), true);
    assert.equal(sentBody(1).from.address, "no_reply@navagathatech.com");
    assert.equal(sentBody(1).attachments, undefined); // ack has no CV
  });
  test("recipient cannot be redirected via form fields", async () => {
    await applyPOST(applyReq({ ...goodApply, to: "x@evil.com", bcc: "y@evil.com", from: "ceo@navagathatech.com" }, { name: "cv.pdf", data: pdf() }));
    assert.deepEqual(sentBody(0).to.map((t: { email_address: { address: string } }) => t.email_address.address), ["hr@navagathatech.com"]);
  });
  test("exe renamed .pdf rejected; macro docx rejected; legacy doc rejected", async () => {
    for (const data of [Buffer.from("MZ\x90\x00 evil"), docx({ "word/vbaProject.bin": "x" }), Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1, 1, 2, 3, 4])]) {
      const res = await applyPOST(applyReq(goodApply, { name: "cv.pdf", data }));
      assert.equal(res.status, 400);
    }
    assert.equal(mailCalls().length, 0);
  });
  test("file over 5 MB rejected", async () => {
    const res = await applyPOST(applyReq(goodApply, { name: "cv.pdf", data: Buffer.concat([pdf(), Buffer.alloc(5 * 1024 * 1024 + 10)]) }));
    assert.ok([400, 413].includes(res.status));
    assert.equal(mailCalls().length, 0);
  });
  test("hostile body size (declared and undeclared) rejected", async () => {
    const huge = applyReq(goodApply, { name: "cv.pdf", data: Buffer.alloc(7 * 1024 * 1024, 1) });
    assert.equal((await applyPOST(huge)).status, 413);
  });
  test("no CV, no consent, honeypot, bad turnstile, wrong origin", async () => {
    assert.equal((await applyPOST(applyReq(goodApply))).status, 400);
    assert.equal((await applyPOST(applyReq({ ...goodApply, consent: "false" }, { name: "cv.pdf", data: pdf() }))).status, 400);
    assert.equal((await applyPOST(applyReq({ ...goodApply, turnstileToken: "bad" }, { name: "cv.pdf", data: pdf() }))).status, 400);
    assert.equal((await applyPOST(applyReq(goodApply, { name: "cv.pdf", data: pdf() }, { origin: "https://evil.com" }))).status, 403);
    const hp = await applyPOST(applyReq({ ...goodApply, website: "x" }, { name: "cv.pdf", data: pdf() }));
    assert.equal(hp.status, 200);
    assert.equal(mailCalls().length, 0);
  });
  test("subject / html injection through job title and message", async () => {
    await applyPOST(applyReq({ ...goodApply, jobTitle: "Dev\r\nBcc: x@evil.com", message: "<script>1</script>" }, { name: "cv.pdf", data: pdf() }));
    const b = sentBody(0);
    assert.ok(!/[\r\n]/.test(b.subject as string));
    assert.ok(!/<script/i.test(b.htmlbody as string));
  });
  test("Content-Type must be multipart", async () => {
    const r = new Request("https://www.navagathatech.com/api/apply", { method: "POST", headers: { origin: "https://www.navagathatech.com", "content-type": "application/json" }, body: "{}" });
    assert.equal((await applyPOST(r)).status, 415);
  });
});
