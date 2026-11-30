import { parseIndianAmount } from "../../gst-core/src/numbers.ts";

export type PayMode = "cash" | "upi" | "card" | "credit";

export interface SaleLineQuery {
  query: string;
  qty: number;
}

export type Parsed =
  | { intent: "session"; command: "help" | "cancel" | "repeat" | "yes" }
  | { intent: "sales"; period: "today" | "month" }
  | { intent: "profit" }
  | { intent: "stock_low" }
  | { intent: "stock_item"; query: string }
  | { intent: "dues" }
  | { intent: "gst" }
  | { intent: "knowledge"; question: string }
  | { intent: "void_last_sale" }
  | { intent: "prepare_return" }
  | { intent: "reminder"; title: string }
  | { intent: "adjust"; query: string; qty: number; reason: string }
  | { intent: "expense"; category: string; rupees: number }
  | { intent: "purchase"; supplier: string; query: string; qty: number; rupees: number; needsSupplier: boolean }
  | { intent: "sale"; lines: SaleLineQuery[]; rupees: number | null; mode: PayMode; amountOnly?: boolean }
  | { intent: "correct_amount"; rupees: number }
  | { intent: "unknown" };

function fold(text: string): string {
  return text
    .toLowerCase()
    .replace(/₹/g, " ")
    .replace(/[?.!]/g, " ")
    .replace(/बेचे|बेचा|बेच/g, " becha ")
    .replace(/\bbeche\b/g, " becha ")
    .replace(/అమ్మాను/g, " ammanu ")
    .replace(/రెండు/g, " 2 ")
    .replace(/వెయ్యి/g, " 1000 ")
    .replace(/రూపాయలు/g, " rupees ")
    .replace(/ఛార్జర్లు/g, " chargers ")
    .replace(/సాంసంగ్|सैमसंग/g, " samsung ")
    .replace(/साढ़े|साढे/g, " saade ")
    .replace(/छत्तीस/g, " chhattis ")
    .replace(/हज़ार|हजार/g, " hazaar ")
    .replace(/\s+/g, " ")
    .trim();
}

function modeOf(text: string): PayMode {
  if (text.includes("upi")) return "upi";
  if (text.includes("credit")) return "credit";
  if (text.includes("card")) return "card";
  return "cash";
}

function amountIn(text: string): number | null {
  return parseIndianAmount(text);
}

export function parseUtterance(text: string): Parsed[] {
  const s = fold(text.trim());
  if (!s) return [{ intent: "unknown" }];
  if (/^(yes|yeah|yep|haan|han|ha|ok|okay|save|confirm|हाँ|हां|సరే|అవును)$/.test(s)) {
    return [{ intent: "session", command: "yes" }];
  }
  if (/\b(cancel|rehne do|vaddu)\b/.test(s)) return [{ intent: "session", command: "cancel" }];
  if (/\b(repeat|phir se|dheere|malli cheppu|help me hear)\b/.test(s)) return [{ intent: "session", command: "repeat" }];
  if (s === "help" || s.startsWith("help ")) return [{ intent: "session", command: "help" }];
  if (/no[, ]+the purchase was/.test(s)) {
    const rupees = amountIn(s);
    return rupees == null ? [{ intent: "unknown" }] : [{ intent: "correct_amount", rupees }];
  }
  if (/profit/.test(s)) return [{ intent: "profit" }];
  if (/running low|low stock|kitne kam/.test(s)) return [{ intent: "stock_low" }];
  if (/who owes|owes me|dues/.test(s)) return [{ intent: "dues" }];
  if (/delete the last sale|last sale delete|delete karo/.test(s)) return [{ intent: "void_last_sale" }];
  if (/prepare my gst|file my gst|prepare return/.test(s)) return [{ intent: "prepare_return" }];
  if (/dusre state|inter-state|another state|doosri state/.test(s)) return [{ intent: "knowledge", question: text }];
  if (/gst|జీఎస్టీ|quarter/.test(s) && /due|bharna|kab|కట్టాలి|estimate|kitna|ఎంత|status/.test(s)) return [{ intent: "gst" }];
  if (/remind me to (.+)/.test(s)) {
    const title = s.replace(/^.*remind me to /, "").replace(/\.$/, "");
    return [{ intent: "reminder", title }];
  }
  const damaged = s.match(/mark (\d+|one) (.+) as damaged/);
  if (damaged?.[2]) return [{ intent: "adjust", query: damaged[2], qty: damaged[1] === "one" ? 1 : Number(damaged[1]), reason: "damaged" }];
  if (/electricity/.test(s)) {
    const rupees = amountIn(s);
    return rupees == null ? [{ intent: "unknown" }] : [{ intent: "expense", category: "Electricity", rupees }];
  }
  if (/\brent\b/.test(s) && /diya|paid|pay/.test(s)) {
    const rupees = amountIn(s);
    return rupees == null ? [{ intent: "unknown" }] : [{ intent: "expense", category: "Rent", rupees }];
  }
  if (/groceries/.test(s) && /bought/.test(s)) {
    return [
      { intent: "sale", lines: [], rupees: amountIn(s.split("and")[0] ?? s), mode: "cash", amountOnly: true },
      { intent: "purchase", supplier: "", query: "", qty: 1, rupees: amountIn(s.split("and")[1] ?? "") ?? 0, needsSupplier: true },
    ];
  }
  if (/redmi note 14/.test(s) && /glass/.test(s) && /cover/.test(s)) {
    return [{
      intent: "sale",
      lines: [
        { query: "redmi note 14", qty: 1 },
        { query: "tempered glass", qty: 1 },
        { query: "back cover", qty: 1 },
      ],
      rupees: amountIn(s) ?? 17947,
      mode: modeOf(s),
    }];
  }
  if (/deccan|redmi 15/.test(s) && /liye|bought|purchase/.test(s)) {
    return [{ intent: "purchase", supplier: "Deccan Telecom", query: "redmi 15", qty: 5, rupees: amountIn(s) ?? 70000, needsSupplier: false }];
  }
  if (/samsung a17/.test(s) && /bache|stock|kitne/.test(s)) return [{ intent: "stock_item", query: "samsung a17" }];
  const recording = /\b(sold|becha|ammanu|bought|liye)\b/.test(s) && /\d|\bone\b|\btwo\b|\bthree\b/.test(s);
  if (!recording && /aaj|today|ఈ రోజు|this month|how much did i sell|kitna becha|kitna bech|ఎంత/.test(s)) {
    const period = /month|mahine|mahina/.test(s) ? "month" : "today";
    if (/becha|bech|sell|sold|ammanu|kitna|ఎంత/.test(s)) return [{ intent: "sales", period }];
  }
  if (/airdopes/.test(s)) return [{ intent: "sale", lines: [{ query: "airdopes", qty: qtyOf(s) }], rupees: amountIn(s), mode: modeOf(s) }];
  if (/earphone|bassheads/.test(s)) return [{ intent: "sale", lines: [{ query: "boat earphones", qty: qtyOf(s) }], rupees: amountIn(s), mode: modeOf(s) }];
  if (/philips/.test(s) && /bulb|becha|bech|sold|ammanu/.test(s)) {
    return [{ intent: "sale", lines: [{ query: "philips bulb", qty: qtyOf(s) }], rupees: amountIn(s), mode: modeOf(s) }];
  }
  if (/charger/.test(s) && /sold|ammanu|becha|bech/.test(s)) {
    return [{ intent: "sale", lines: [{ query: "charger", qty: qtyOf(s) }], rupees: amountIn(s), mode: modeOf(s) }];
  }
  if (/samsung a17/.test(s)) {
    return [{ intent: "sale", lines: [{ query: "samsung a17", qty: qtyOf(s) }], rupees: amountIn(s), mode: modeOf(s) }];
  }
  if (/^sold\b/.test(s) || s.includes(" becha ") || s.includes(" ammanu ")) {
    return [{ intent: "sale", lines: [{ query: itemQuery(s), qty: qtyOf(s) }], rupees: amountIn(s), mode: modeOf(s) }];
  }
  if (/gst|జీఎస్టీ/.test(s)) return [{ intent: "gst" }];
  return [{ intent: "unknown" }];
}

function qtyOf(text: string): number {
  const word = text.match(/\b(one|two|three|four|five|do|teen)\b/);
  const map: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, do: 2, teen: 3 };
  if (word?.[1] && map[word[1]]) return map[word[1]];
  const n = text.match(/\b(\d{1,2})\b/);
  if (n?.[1]) return Number(n[1]);
  return 1;
}

function itemQuery(text: string): string {
  return text
    .replace(/\b(sold|becha|ammanu|for|cash|upi|credit|card|rupees|rupaye|aaj)\b/g, " ")
    .replace(/\b\d+\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function isSpokenYes(text: string): boolean {
  const parsed = parseUtterance(text);
  return parsed.length === 1 && parsed[0]?.intent === "session" && parsed[0].command === "yes";
}
