/** Indian grouping, no Intl — Hermes and browsers disagree on that output. */
export function formatINR(paise: number): string {
  const negative = paise < 0;
  const abs = Math.abs(Math.trunc(paise));
  const rupees = Math.floor(abs / 100);
  const rem = abs % 100;
  const body = groupIndian(rupees) + (rem === 0 ? "" : "." + String(rem).padStart(2, "0"));
  return (negative ? "-₹" : "₹") + body;
}

function groupIndian(n: number): string {
  const s = String(n);
  if (s.length <= 3) return s;
  const head = s.slice(0, -3);
  const tail = s.slice(-3);
  const pairs: string[] = [];
  let rest = head;
  while (rest.length > 2) {
    pairs.unshift(rest.slice(-2));
    rest = rest.slice(0, -2);
  }
  if (rest) pairs.unshift(rest);
  return pairs.join(",") + "," + tail;
}

/** Nearest rupee. 50 paise and above rounds away from zero. */
export function roundRupee(paise: number): number {
  const sign = paise < 0 ? -1 : 1;
  const abs = Math.abs(Math.trunc(paise));
  const rupees = Math.floor(abs / 100);
  const rem = abs % 100;
  const rounded = rem >= 50 ? rupees + 1 : rupees;
  return sign * rounded * 100;
}

export function rupeesToPaise(rupees: number): number {
  return Math.round(rupees * 100);
}
