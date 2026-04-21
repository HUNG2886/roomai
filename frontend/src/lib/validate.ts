import {
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE_BYTES,
} from "./constants";

export type ValidationResult =
  | { ok: true }
  | { ok: false; reason: string };

export function validateImageFile(file: File): ValidationResult {
  if (!ALLOWED_MIME_TYPES.includes(file.type as (typeof ALLOWED_MIME_TYPES)[number])) {
    return { ok: false, reason: "Only JPG or PNG images are allowed." };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    const mb = (MAX_FILE_SIZE_BYTES / (1024 * 1024)).toFixed(0);
    return { ok: false, reason: `Image must be under ${mb}MB.` };
  }
  return { ok: true };
}
