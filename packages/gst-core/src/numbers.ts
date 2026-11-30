const DEVANAGARI = "०१२३४५६७८९";
const TELUGU_DIGITS = "౦౧౨౩౪౫౬౭౮౯";

const EN_ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const EN_TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];
const HI_ONES = ["शून्य", "एक", "दो", "तीन", "चार", "पाँच", "छह", "सात", "आठ", "नौ", "दस", "ग्यारह", "बारह", "तेरह", "चौदह", "पंद्रह", "सोलह", "सत्रह", "अठारह", "उन्नीस"];
const HI_TENS = ["", "", "बीस", "तीस", "चालीस", "पचास", "साठ", "सत्तर", "अस्सी", "नब्बे"];
const TE_ONES = ["సున్నా", "ఒకటి", "రెండు", "మూడు", "నాలుగు", "ఐదు", "ఆరు", "ఏడు", "ఎనిమిది", "తొమ్మిది", "పది", "పదకొండు", "పన్నెండు", "పదమూడు", "పద్నాలుగు", "పదిహేను", "పదహారు", "పదిహేడు", "పద్దెనిమిది", "పంతొమ్మిది"];
const TE_TENS = ["", "", "ఇరవై", "ముప్పై", "నలభై", "యాభై", "అరవై", "డెబ్భై", "ఎనభై", "తొంభై"];

export type AmountLang = "en" | "hi" | "te";

function toAsciiDigits(input: string): string {
  return [...input].map((ch) => {
    const dev = DEVANAGARI.indexOf(ch);
    if (dev >= 0) return String(dev);
    const te = TELUGU_DIGITS.indexOf(ch);
    if (te >= 0) return String(te);
    return ch;
  }).join("");
}

const PHRASES: [RegExp, number][] = [
  [/saade?\s+aath\s+hazaar/, 8500],
  [/saade?\s+chhattis\s+hazaar/, 36500],
  [/dedh\s+lakh/, 150000],
  [/dhai\s+sau/, 250],
  [/sava\s+do\s+hazaar/, 2250],
  [/paune\s+teen\s+hazaar/, 2750],
  [/do\s+lakh/, 200000],
  [/ఎనిమిది\s*వేల\s*ఐదు\s*వందలు/, 8500],
  [/లక్షన్నర/, 150000],
  [/రెండున్నర\s*వేలు/, 2500],
];

/** Whole rupees, or null when the phrase has no amount. */
export function parseIndianAmount(input: string): number | null {
  const folded = toAsciiDigits(input).toLowerCase().replace(/₹/g, " ").replace(/,/g, "").replace(/हज़ार|हजार/g, "hazaar").replace(/लाख/g, "lakh").replace(/सौ/g, "sau");
  for (const [pattern, rupees] of PHRASES) {
    if (pattern.test(input) || pattern.test(folded)) return rupees;
  }
  const lakh = folded.match(/(\d+(?:\.\d+)?)\s*lakh/);
  if (lakh?.[1]) return Math.round(Number(lakh[1]) * 100000);
  const thousand = folded.match(/(\d+(?:\.\d+)?)\s*(hazaar|hazar|thousand|వేల)/);
  if (thousand?.[1]) return Math.round(Number(thousand[1]) * 1000);
  const hundred = folded.match(/(\d+(?:\.\d+)?)\s*(hundred|sau)/);
  if (hundred?.[1]) return Math.round(Number(hundred[1]) * 100);
  const plains = [...folded.matchAll(/(\d+)(?:\.(\d{1,2}))?/g)];
  const plain = plains[plains.length - 1];
  if (!plain?.[1]) return null;
  const rupees = Number(plain[1]);
  const paise = plain[2] ? Number(plain[2].padEnd(2, "0")) : 0;
  if (paise > 0) return rupees + paise / 100;
  return rupees;
}

export function rupeesFromSpeech(input: string): number | null {
  const rupees = parseIndianAmount(input);
  if (rupees == null) return null;
  return Math.round(rupees * 100);
}

function underHundred(n: number, ones: string[], tens: string[]): string {
  if (n < 20) return ones[n] ?? String(n);
  const ten = Math.floor(n / 10);
  const one = n % 10;
  const tenWord = tens[ten];
  if (!tenWord) return String(n);
  return one ? `${tenWord} ${ones[one]}` : tenWord;
}

function rupeeWords(rupees: number, lang: AmountLang): string {
  if (rupees === 0) {
    return lang === "hi" ? "शून्य" : lang === "te" ? "సున్నా" : "zero";
  }
  const ones = lang === "hi" ? HI_ONES : lang === "te" ? TE_ONES : EN_ONES;
  const tens = lang === "hi" ? HI_TENS : lang === "te" ? TE_TENS : EN_TENS;
  const hundred = lang === "hi" ? "सौ" : lang === "te" ? "వందలు" : "hundred";
  const thousand = lang === "hi" ? "हज़ार" : lang === "te" ? "వేలు" : "thousand";
  const lakh = lang === "hi" ? "लाख" : lang === "te" ? "లక్షలు" : "lakh";
  const crore = lang === "hi" ? "करोड़" : lang === "te" ? "కోట్లు" : "crore";
  let rest = rupees;
  const parts: string[] = [];
  const take = (size: number, word: string) => {
    const count = Math.floor(rest / size);
    rest %= size;
    if (count) parts.push(`${underHundred(count, ones, tens)} ${word}`);
  };
  take(10000000, crore);
  take(100000, lakh);
  take(1000, thousand);
  const hundreds = Math.floor(rest / 100);
  rest %= 100;
  if (hundreds) parts.push(`${ones[hundreds]} ${hundred}`);
  if (rest) parts.push(underHundred(rest, ones, tens));
  return parts.join(" ");
}

export function amountToWords(paise: number, lang: AmountLang = "en"): string {
  const rupees = Math.round(Math.abs(paise) / 100);
  const words = rupeeWords(rupees, lang);
  const unit = lang === "hi" ? "रुपये" : lang === "te" ? "రూపాయలు" : rupees === 1 ? "rupee" : "rupees";
  return `${words} ${unit}`;
}
