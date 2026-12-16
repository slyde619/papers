import { customAlphabet } from "nanoid";

// No I, L, O, U
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const gen = customAlphabet(ALPHABET, 8);

export function newReceiptId() {
  const raw = gen();
  return `RCV-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

export const newId = customAlphabet("0123456789abcdefghijklmnopqrstuvwxyz", 16);

export function normalizeReceiptId(input: string): string | null {
  let s = input.trim();
  const fromUrl = s.match(/\/verify\/([^/?#\s]+)/i);
  if (fromUrl) s = decodeURIComponent(fromUrl[1]);
  s = s.toUpperCase().replace(/[^0-9A-Z]/g, "").replace(/O/g, "0").replace(/[IL]/g, "1");
  if (s.startsWith("RCV")) s = s.slice(3);
  if (s.length !== 8) return null;
  for (const ch of s) if (!ALPHABET.includes(ch)) return null;
  return `RCV-${s.slice(0, 4)}-${s.slice(4)}`;
}
