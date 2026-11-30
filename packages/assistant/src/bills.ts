export interface BillLine {
  description: string;
  qty: number;
  amountPaise: number;
  sku: string | null;
  confidence: "high" | "low";
}

export interface SampleBill {
  id: string;
  title: string;
  style: string;
  outcome: "purchase" | "expense" | "purchase_return" | "attachment" | "retake" | "duplicate" | "split";
  partyName: string;
  invoiceNo: string | null;
  totalPaise: number;
  lines: BillLine[];
  questions: string[];
  note: string;
}

export const SAMPLE_BILLS: SampleBill[] = [
  {
    id: "handwritten-te",
    title: "Handwritten Telugu and Hindi bill",
    style: "Handwritten, mixed script",
    outcome: "purchase",
    partyName: "Local kachha supplier",
    invoiceNo: null,
    totalPaise: 154000,
    lines: [
      { description: "Philips 9W bulb", qty: 20, amountPaise: 154000, sku: "ELE-PHL-9W", confidence: "low" },
    ],
    questions: ["The quantity looks like 20 and the line says 20 × 77 = 1,540. Is 20 bulbs correct?", "No GSTIN is printed. Record this as a purchase from an unregistered supplier?"],
    note: "Prices are tax-inclusive. Nothing is saved until you confirm the unclear lines.",
  },
  {
    id: "einvoice-dta",
    title: "Deccan Telecom e-invoice",
    style: "E-invoice PDF",
    outcome: "purchase",
    partyName: "Deccan Telecom Agencies Pvt Ltd",
    invoiceNo: "DTA-2627-2201",
    totalPaise: 8999400,
    lines: [
      { description: "Redmi 15 5G", qty: 6, amountPaise: 8999400, sku: "MOB-RED-15", confidence: "high" },
    ],
    questions: [],
    note: "IRN and acknowledgement number were read from the PDF text layer. Totals match the lines.",
  },
  {
    id: "thermal-tea",
    title: "Thermal tea receipt",
    style: "Thermal receipt",
    outcome: "expense",
    partyName: "Green Leaf Cafe",
    invoiceNo: "GL-441",
    totalPaise: 18000,
    lines: [{ description: "Tea and snacks", qty: 1, amountPaise: 18000, sku: null, confidence: "high" }],
    questions: [],
    note: "This is a shop expense, not stock.",
  },
  {
    id: "electricity",
    title: "TGSPDCL electricity bill",
    style: "Utility bill",
    outcome: "expense",
    partyName: "TGSPDCL",
    invoiceNo: "TG-11820",
    totalPaise: 485000,
    lines: [{ description: "Electricity", qty: 1, amountPaise: 485000, sku: null, confidence: "high" }],
    questions: [],
    note: "Expense category: Electricity.",
  },
  {
    id: "credit-note",
    title: "Supplier credit note",
    style: "Credit note",
    outcome: "purchase_return",
    partyName: "Nizam Electricals & Lighting",
    invoiceNo: "NEL/CN/19",
    totalPaise: 220000,
    lines: [{ description: "Philips 9W LED Bulb", qty: 20, amountPaise: 220000, sku: "ELE-PHL-9W", confidence: "high" }],
    questions: [],
    note: "This reduces stock and records a purchase return.",
  },
  {
    id: "challan",
    title: "Delivery challan",
    style: "Challan",
    outcome: "attachment",
    partyName: "Lumen Consumer Electronics Pvt Ltd",
    invoiceNo: "LCE-DC-12",
    totalPaise: 0,
    lines: [],
    questions: [],
    note: "A challan is kept as a supporting paper. It does not create a purchase.",
  },
  {
    id: "blurry",
    title: "Blurry supplier photo",
    style: "Photo",
    outcome: "retake",
    partyName: "Unknown",
    invoiceNo: null,
    totalPaise: 0,
    lines: [],
    questions: [],
    note: "The photo is too blurred to read a total. Take it again, or type the bill.",
  },
  {
    id: "duplicate",
    title: "Sri Venkateswara invoice already on file",
    style: "Printed invoice",
    outcome: "duplicate",
    partyName: "Sri Venkateswara Mobile Distributors",
    invoiceNo: "SVD/26-27/0412",
    totalPaise: 0,
    lines: [],
    questions: [],
    note: "This invoice number is already in your purchases. It is not saved again.",
  },
  {
    id: "two-bills",
    title: "Two bills in one photo",
    style: "Photo",
    outcome: "split",
    partyName: "Two suppliers",
    invoiceNo: null,
    totalPaise: 0,
    lines: [],
    questions: ["This photo has two bills. Photograph one bill at a time."],
    note: "Nothing is saved from a mixed photo.",
  },
];

export function sampleBill(id: string): SampleBill | undefined {
  return SAMPLE_BILLS.find((bill) => bill.id === id);
}
