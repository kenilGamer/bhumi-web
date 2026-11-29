import "server-only";
import { randomInt } from "node:crypto";

// Crockford base32 without easily-confused characters (no I, L, O, U).
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

/** BHM-YYMMDD-XXXX, e.g. BHM-261129-7K2Q (date in IST). */
export function newReference(now = new Date()) {
  const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
  const ymd = ist.toISOString().slice(2, 10).replaceAll("-", "");
  let suffix = "";
  for (let i = 0; i < 4; i++) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `BHM-${ymd}-${suffix}`;
}
