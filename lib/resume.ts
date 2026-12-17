export type ResumeType = "pdf" | "doc" | "docx";

const DOCX_MARKER_WORD = Buffer.from("word/", "ascii");
const DOCX_MARKER_CONTENT_TYPES = Buffer.from("[Content_Types].xml", "ascii");

export function detectResumeType(bytes: Uint8Array): ResumeType | null {
  if (bytes.length >= 5 &&
      String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3], bytes[4]) === "%PDF-") {
    return "pdf";
  }
  if (bytes.length >= 8 &&
      bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 &&
      bytes[3] === 0xe0 && bytes[4] === 0xa1 && bytes[5] === 0xb1 &&
      bytes[6] === 0x1a && bytes[7] === 0xe1) {
    return "doc";
  }
  // Verify ZIP magic bytes AND OOXML Word markers so arbitrary ZIP archives are rejected
  if (bytes.length >= 30 &&
      bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 &&
      bytes[3] === 0x04) {
    const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (buf.includes(DOCX_MARKER_WORD) || buf.includes(DOCX_MARKER_CONTENT_TYPES)) {
      return "docx";
    }
  }
  return null;
}
