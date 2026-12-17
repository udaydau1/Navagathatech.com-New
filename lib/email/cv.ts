import { randomBytes } from "node:crypto";
import { MAX_CV_BYTES } from "./config";

export type CvKind = "pdf" | "docx";
export const CV_MIME: Record<CvKind, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

export class CvError extends Error {}

function ascii(buf: Uint8Array, start: number, end: number): string {
  let s = "";
  for (let i = start; i < end && i < buf.length; i++) s += String.fromCharCode(buf[i]);
  return s;
}

function looksLikePdf(buf: Buffer): boolean {
  if (!ascii(buf, 0, 1024).includes("%PDF-")) return false;
  // Allow trailing whitespace/garbage, but a real PDF has %%EOF near the end.
  if (!ascii(buf, Math.max(0, buf.length - 2048), buf.length).includes("%%EOF")) return false;
  // Best-effort: refuse PDFs with auto-launch / script actions (uncompressed objects only).
  const raw = buf.toString("latin1");
  if (/\/(Launch|JavaScript|JS|RichMedia|EmbeddedFile)\b/.test(raw)) return false;
  return true;
}

/** Lists entry names from a ZIP central directory without inflating anything. */
function zipEntryNames(buf: Buffer): string[] | null {
  if (buf.length < 22 || buf.readUInt32LE(0) !== 0x04034b50) return null;
  const minEocd = Math.max(0, buf.length - 22 - 0xffff);
  let eocd = -1;
  for (let i = buf.length - 22; i >= minEocd; i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) return null;
  const total = buf.readUInt16LE(eocd + 10);
  let offset = buf.readUInt32LE(eocd + 16);
  if (total > 5000) return null; // implausible for a CV; also bounds work below
  const names: string[] = [];
  for (let n = 0; n < total; n++) {
    if (offset + 46 > buf.length || buf.readUInt32LE(offset) !== 0x02014b50) return null;
    const flags = buf.readUInt16LE(offset + 8);
    if (flags & 1) return null; // encrypted
    const nameLen = buf.readUInt16LE(offset + 28);
    const extraLen = buf.readUInt16LE(offset + 30);
    const commentLen = buf.readUInt16LE(offset + 32);
    if (offset + 46 + nameLen > buf.length) return null;
    names.push(buf.toString("utf8", offset + 46, offset + 46 + nameLen));
    offset += 46 + nameLen + extraLen + commentLen;
  }
  return names;
}

function looksLikeDocx(buf: Buffer): boolean {
  const names = zipEntryNames(buf);
  if (!names) return false;
  if (!names.includes("[Content_Types].xml") || !names.includes("word/document.xml")) return false;
  // No macros, embedded executables/OLE, or path traversal entries.
  return !names.some((n) => /vbaProject\.bin$/i.test(n) || /\/embeddings\//i.test(n) || /\.(exe|dll|js|vbs|bat|cmd|scr|ps1)$/i.test(n) || n.includes("..") || n.startsWith("/"));
}

/** Detects the real type from content. The client-supplied name, extension and MIME are ignored. */
export function inspectCv(bytes: Uint8Array): CvKind {
  if (!bytes.length) throw new CvError("empty");
  if (bytes.length > MAX_CV_BYTES) throw new CvError("too-large");
  const buf = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (looksLikePdf(buf)) return "pdf";
  if (looksLikeDocx(buf)) return "docx";
  throw new CvError("type");
}

/** Safe attachment name: ASCII allow-list, no paths, extension forced from the detected type. */
export function safeCvFilename(original: string | undefined, kind: CvKind): string {
  const base = (original || "").split(/[\\/]/).pop() || "";
  const stem = base
    .replace(/\.[^.]*$/, "")
    .normalize("NFKD")
    .replace(/[^A-Za-z0-9 _-]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .slice(0, 60);
  return `${stem || "CV"}-${randomBytes(4).toString("hex")}.${kind}`;
}
