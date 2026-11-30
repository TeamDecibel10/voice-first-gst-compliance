const CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const GSTIN_RE = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export function gstinChecksumChar(first14: string): string {
  let factor = 2;
  let sum = 0;
  for (let i = first14.length - 1; i >= 0; i--) {
    const code = CHARSET.indexOf(first14[i] ?? "");
    if (code < 0) return "";
    let digit = factor * code;
    factor = factor === 2 ? 1 : 2;
    digit = Math.floor(digit / 36) + (digit % 36);
    sum += digit;
  }
  return CHARSET[(36 - (sum % 36)) % 36] ?? "";
}

export type GstinCheck =
  | { ok: true; stateCode: string }
  | { ok: false; reason: "length" | "pattern" | "checksum" };

export function checkGstin(value: string): GstinCheck {
  const gstin = value.toUpperCase().replace(/\s/g, "");
  if (gstin.length !== 15) return { ok: false, reason: "length" };
  if (!GSTIN_RE.test(gstin)) return { ok: false, reason: "pattern" };
  const expected = gstinChecksumChar(gstin.slice(0, 14));
  if (expected !== gstin[14]) return { ok: false, reason: "checksum" };
  return { ok: true, stateCode: gstin.slice(0, 2) };
}
