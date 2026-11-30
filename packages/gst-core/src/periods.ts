/** Indian financial year and composition quarters. Dates are IST calendar days, YYYY-MM-DD. */

export function fyOf(isoDate: string): string {
  const year = Number(isoDate.slice(0, 4));
  const month = Number(isoDate.slice(5, 7));
  const start = month >= 4 ? year : year - 1;
  return `${start}-${String(start + 1).slice(2)}`;
}

export function quarterOf(isoDate: string): 1 | 2 | 3 | 4 {
  const month = Number(isoDate.slice(5, 7));
  if (month >= 4 && month <= 6) return 1;
  if (month >= 7 && month <= 9) return 2;
  if (month >= 10 && month <= 12) return 3;
  return 4;
}

export function periodKeyOf(isoDate: string): string {
  return `${fyOf(isoDate)}-Q${quarterOf(isoDate)}`;
}

export function periodRange(periodKey: string): { from: string; to: string } {
  const match = /^(\d{4})-(\d{2})-Q([1-4])$/.exec(periodKey);
  if (!match) throw new Error(`Bad period key ${periodKey}`);
  const startYear = Number(match[1]);
  const q = Number(match[3]);
  if (q === 1) return { from: `${startYear}-04-01`, to: `${startYear}-06-30` };
  if (q === 2) return { from: `${startYear}-07-01`, to: `${startYear}-09-30` };
  if (q === 3) return { from: `${startYear}-10-01`, to: `${startYear}-12-31` };
  const endYear = startYear + 1;
  return { from: `${endYear}-01-01`, to: `${endYear}-03-31` };
}

/** CMP-08 is due on the 18th of the month after the quarter. */
export function cmp08DueDate(periodKey: string): string {
  const { to } = periodRange(periodKey);
  const year = Number(to.slice(0, 4));
  const month = Number(to.slice(5, 7));
  const dueMonth = month === 12 ? 1 : month + 1;
  const dueYear = month === 12 ? year + 1 : year;
  return `${dueYear}-${String(dueMonth).padStart(2, "0")}-18`;
}

export function addDays(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d) + days * 86400000;
  const next = new Date(utc);
  const yy = next.getUTCFullYear();
  const mm = String(next.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(next.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function todayIst(now = new Date()): string {
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return fmt.format(now);
}

export function daysBetween(from: string, to: string): number {
  const a = Date.parse(from + "T00:00:00Z");
  const b = Date.parse(to + "T00:00:00Z");
  return Math.round((b - a) / 86400000);
}
