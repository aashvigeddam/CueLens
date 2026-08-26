// ─── Image content validation ─────────────────────────────────────────────────
// A browser-supplied MIME type is user-controlled and must never be trusted on
// its own: any file can claim to be "image/png". These checks read the actual
// leading bytes so only real PNG, JPEG, and WebP data reaches the model.
//
// SVG is deliberately unsupported. It is an XML document that can carry script
// and external references, so it is not treated as an image anywhere here.

export type DetectedImage = "image/png" | "image/jpeg" | "image/webp"

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
const JPEG_SIGNATURE = [0xff, 0xd8, 0xff]
const RIFF_SIGNATURE = [0x52, 0x49, 0x46, 0x46] // "RIFF"
const WEBP_SIGNATURE = [0x57, 0x45, 0x42, 0x50] // "WEBP" at offset 8

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  if (bytes.length < offset + signature.length) return false
  return signature.every((byte, i) => bytes[offset + i] === byte)
}

/**
 * Identify an image by its magic bytes. Returns null when the bytes do not
 * match a supported format, which includes every non-image payload.
 */
export function detectImageType(bytes: Uint8Array): DetectedImage | null {
  if (startsWith(bytes, PNG_SIGNATURE)) return "image/png"
  if (startsWith(bytes, JPEG_SIGNATURE)) return "image/jpeg"
  if (startsWith(bytes, RIFF_SIGNATURE) && startsWith(bytes, WEBP_SIGNATURE, 8)) {
    return "image/webp"
  }
  return null
}

/** Number of leading bytes needed to identify any supported format. */
export const SNIFF_BYTES = 16
