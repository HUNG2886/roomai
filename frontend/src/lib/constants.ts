export const STYLES = [
  {
    id: "modern",
    label: "Modern",
    desc: "Contemporary lines, neutral tones",
  },
  {
    id: "minimalist",
    label: "Minimalist",
    desc: "Clean, white, simple furniture",
  },
  {
    id: "japanese",
    label: "Japanese",
    desc: "Wood, warm light, zen style",
  },
  {
    id: "luxury",
    label: "Luxury",
    desc: "Marble, gold accents, premium decor",
  },
] as const;

export type StyleId = (typeof STYLES)[number]["id"];

export const MAX_EDGE = 1024;
export const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png"] as const;

export const FREE_LIMIT = 5;
