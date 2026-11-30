import { applyPurchase, applySale, cmp08ForPeriod, periodKeyOf, fyOf, cmp08DueDate, addDays, roundRupee } from "../../gst-core/src/index.ts";
import { BASE_MONTH_RUPEES, CATALOGUE, CATEGORY_SHARE, MONTH_MULTIPLIER } from "./catalogue.ts";
import type { Item, Party, ShopSnapshot, Transaction, TxnLine } from "./types.ts";

const BUSINESS_ID = "d3c1be10-e1ec-41ec-8b00-dec1be100001";
const OUT_OF_STOCK = new Set(["ACC-MI-PB10", "ACC-BOT-AD141"]);
const PROTECTED = new Set(["MOB-RED-N14", "ACC-SHX-TG", "ACC-SHX-BC"]);
const LOW = ["MOB-SAM-A17", "ELE-PHL-9W", "ACC-BOT-BH100", "ACC-SAM-25W", "ACC-SDK-64", "SAP-CRM-HSP"];

const SUPPLIERS: Party[] = [
  party("SVD", "supplier", "Sri Venkateswara Mobile Distributors", "36ADVFS4417K1ZE", "36"),
  party("DTA", "supplier", "Deccan Telecom Agencies Pvt Ltd", "36AAGCD8812N1Z7", "36"),
  party("HMW", "supplier", "Hyderabad Mobile World Distributors LLP", "36AAQFH3390B1ZD", "36"),
  party("NEL", "supplier", "Nizam Electricals & Lighting", "36CJXPS7781Q1ZJ", "36"),
  party("SKH", "supplier", "Sai Krishna Home Appliances", "36ABEFS2290H1Z3", "36"),
  party("LCE", "supplier", "Lumen Consumer Electronics Pvt Ltd", "36AAHCL5521J1ZE", "36"),
  party("TZC", "supplier", "TechZone Computer Peripherals", "36BPZPN9910E1Z9", "36"),
  party("SGA", "supplier", "Shree Ganesh Accessories Wholesale", "27AAZFS6612R1Z0", "27"),
  party("SAD", "supplier", "Silicon Audio Distributors Pvt Ltd", "29AACCS3307M1Z5", "29"),
];

function party(code: string, kind: Party["kind"], name: string, gstin: string, stateCode: string): Party {
  return { id: `party:${code}`, kind, name, phoneLast4: "0000", gstin, stateCode };
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rupees(value: number): number {
  return Math.round(value * 100);
}

function eachDay(from: string, to: string): string[] {
  const days: string[] = [];
  let cursor = from;
  while (cursor <= to) {
    days.push(cursor);
    cursor = addDays(cursor, 1);
  }
  return days;
}

function weekday(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

interface Books {
  parties: Party[];
  items: Item[];
  transactions: Transaction[];
  invoiceNo: number;
  supplierNo: Record<string, number>;
}

export function generateShop(from = "2026-01-01", to = "2026-11-28"): ShopSnapshot {
  const books = openBooks();
  for (const day of eachDay(from, to)) tradeDay(books, day);
  applyScenarios(books, to);
  return finish(books, to);
}

export function topUpShop(snapshot: ShopSnapshot, today: string): ShopSnapshot {
  if (today <= snapshot.templateUntil) {
    slideDraft(snapshot, today);
    return snapshot;
  }
  const books: Books = {
    parties: snapshot.parties.map((p) => ({ ...p })),
    items: snapshot.items.map((i) => ({ ...i })),
    transactions: snapshot.transactions.map((t) => ({ ...t, lines: t.lines.map((l) => ({ ...l })) })),
    invoiceNo: maxInvoice(snapshot.transactions),
    supplierNo: {},
  };
  for (const day of eachDay(addDays(snapshot.templateUntil, 1), today)) tradeDay(books, day, true);
  reapplyStockTargets(books);
  const next: ShopSnapshot = { ...snapshot, templateUntil: today, items: books.items, transactions: books.transactions };
  slideDraft(next, today);
  return next;
}

function maxInvoice(txns: Transaction[]): number {
  let max = 0;
  for (const txn of txns) {
    const match = txn.docNumber?.match(/(\d+)$/);
    if (match) max = Math.max(max, Number(match[1]));
  }
  return max;
}

function openBooks(): Books {
  const customers = customerParties();
  const items: Item[] = CATALOGUE.map((sku) => {
    const landed = rupees(sku.cost * 1.18);
    return {
      id: `item:${sku.sku}`,
      sku: sku.sku,
      name: sku.name,
      brand: sku.name.split(" ")[0] ?? "",
      category: sku.cat,
      unit: sku.unit,
      hsn: sku.hsn,
      salePricePaise: rupees(sku.sell),
      mrpPaise: rupees(sku.mrp),
      avgCostPaise: landed,
      qtyOnHand: sku.opening,
      reorderLevel: sku.reorder,
      supplierId: `party:${sku.supplier}`,
      purchaseGstRateBp: 1800,
    };
  });
  return {
    parties: [...SUPPLIERS, ...customers],
    items,
    transactions: [],
    invoiceNo: 0,
    supplierNo: {},
  };
}

function customerParties(): Party[] {
  const names = [
    "Srinivas Goud", "Lakshmi Prasanna", "Mohammed Arif", "Venkatesh Yadav", "Priya Sharma",
    "Ramesh Naidu", "Ayesha Begum", "John Wesley", "Sravani Reddy", "Abdul Rahman",
    "Kavitha Rao", "Anil Kumar", "Suresh Kumar", "Fatima Begum", "Raju Yadav",
  ];
  const people: Party[] = names.map((name, index) => ({
    id: `party:c${index}`,
    kind: "customer",
    name,
    phoneLast4: String(1000 + index).slice(-4),
    gstin: null,
    stateCode: "36",
  }));
  people.push(
    { id: "party:skyline", kind: "customer", name: "Skyline PG Hostel", phoneLast4: "2281", gstin: "36AWRPK2281C1ZH", stateCode: "36" },
    { id: "party:bright", kind: "customer", name: "Bright Future Tutorials", phoneLast4: "7734", gstin: "36ABQFB7734D1Z9", stateCode: "36" },
  );
  people.unshift({ id: "party:walkin", kind: "customer", name: "Walk-in", phoneLast4: "", gstin: null, stateCode: "36" });
  return people;
}

function tradeDay(books: Books, day: string, protectStock = false): void {
  const rng = mulberry32(hashSeed(`decibel-electronics-v1:${day}`));
  const month = Number(day.slice(5, 7));
  const year = Number(day.slice(0, 4));
  const dim = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const monthTarget = BASE_MONTH_RUPEES * (MONTH_MULTIPLIER[month] ?? 1);
  const dow = weekday(day);
  const dayWeight = dow === 0 ? 1.3 : dow === 6 ? 1.15 : 0.9;
  const dayTarget = (monthTarget / dim) * dayWeight * 1.08;
  const billTarget = Math.max(5, Math.round(7 * dayWeight));
  let made = 0;
  for (let bill = 0; bill < billTarget; bill++) {
    const remaining = dayTarget - made;
    const budget = bill === billTarget - 1 ? remaining : remaining / (billTarget - bill);
    const sale = makeSale(books, day, rng, protectStock, Math.max(80, budget));
    if (!sale) continue;
    made += sale.totalPaise / 100;
  }
  if (day.endsWith("-01")) {
    addExpense(books, day, "Salary", "Suresh K", 1400000, "upi");
    addExpense(books, day, "Salary", "Imran Pasha", 900000, "cash");
  }
  if (day.endsWith("-03")) addExpense(books, day, "Rent", "M. Narasimha Rao", 1600000, "upi");
  if (day.endsWith("-07")) addExpense(books, day, "Internet", "ACT Fibernet", 104900, "upi");
  if (day.endsWith("-12")) addExpense(books, day, "Electricity", "TGSPDCL", month >= 4 && month <= 6 ? 520000 : 380000, "upi");
  restock(books, day);
}

function makeSale(books: Books, day: string, rng: () => number, protectStock: boolean, budgetRupees: number): Transaction | null {
  const budgetPaise = budgetRupees * 100;
  const cat = pickCategory(rng, Number(day.slice(5, 7)));
  const affordable = books.items.filter((item) => {
    if (item.qtyOnHand <= 0 || item.salePricePaise > budgetPaise * 1.25) return false;
    if (protectStock && OUT_OF_STOCK.has(item.sku)) return false;
    if (protectStock && PROTECTED.has(item.sku) && item.qtyOnHand <= 2) return false;
    return true;
  });
  const inCat = affordable.filter((item) => item.category === cat);
  const pool = inCat.length > 0 ? inCat : affordable;
  const item = pool[Math.floor(rng() * pool.length)];
  if (!item) return null;
  const qty = Math.max(1, Math.min(item.qtyOnHand, Math.floor(budgetPaise / item.salePricePaise)));
  const sold = applySale(item.qtyOnHand, item.avgCostPaise, qty);
  item.qtyOnHand = sold.qty;
  const lineTotal = item.salePricePaise * qty;
  const credit = rng() < 0.05;
  const mode = credit ? "credit" : rng() < 0.4 ? "cash" : rng() < 0.85 ? "upi" : "card";
  const customers = books.parties.filter((p) => p.kind === "customer" && p.id !== "party:walkin");
  const partyId = credit || rng() < 0.35 ? customers[Math.floor(rng() * customers.length)]!.id : "party:walkin";
  return pushTxn(books, {
    type: "sale",
    day,
    partyId,
    total: lineTotal,
    taxable: lineTotal,
    mode,
    paid: credit ? 0 : lineTotal,
    due: credit ? lineTotal : 0,
    lines: [line(item, qty, item.salePricePaise, sold.cogsPaise / qty)],
    notes: "",
    expenseCategory: null,
    supplierInvoiceNo: null,
  });
}

function pickCategory(rng: () => number, month: number): string {
  const weights = { ...CATEGORY_SHARE };
  if (month >= 4 && month <= 5) weights.AC = (weights.AC ?? 0) * 3;
  if (month >= 10 && month <= 11) {
    weights.TV = (weights.TV ?? 0) * 1.5;
    weights.MOB = (weights.MOB ?? 0) * 1.3;
  }
  const entries = Object.entries(weights);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  let cursor = rng() * total;
  for (const [cat, weight] of entries) {
    cursor -= weight;
    if (cursor <= 0) return cat;
  }
  return "ACC";
}

function restock(books: Books, day: string): void {
  const low = books.items.filter((item) => item.qtyOnHand <= item.reorderLevel && !OUT_OF_STOCK.has(item.sku));
  const bySupplier = new Map<string, Item[]>();
  for (const item of low) {
    const list = bySupplier.get(item.supplierId) ?? [];
    list.push(item);
    bySupplier.set(item.supplierId, list);
  }
  for (const [supplierId, items] of bySupplier) {
    const supplier = books.parties.find((p) => p.id === supplierId);
    if (!supplier) continue;
    const inter = supplier.stateCode !== "36";
    const lines: TxnLine[] = [];
    let taxable = 0;
    for (const item of items) {
      const qty = Math.max(item.reorderLevel * 2, 2);
      const seed = CATALOGUE.find((sku) => sku.sku === item.sku);
      const rate = rupees(seed?.cost ?? item.avgCostPaise / 118);
      const landed = rupees((seed?.cost ?? 0) * 1.18);
      const next = applyPurchase(item.qtyOnHand, item.avgCostPaise, qty, landed || rate);
      item.qtyOnHand = next.qty;
      item.avgCostPaise = next.avgCostPaise;
      const lineTotal = rate * qty;
      taxable += lineTotal;
      lines.push(line(item, qty, rate, landed || rate));
    }
    const tax = roundRupee(taxable * 0.18);
    const cgst = inter ? 0 : roundRupee(tax / 2);
    const sgst = inter ? 0 : tax - cgst;
    const igst = inter ? tax : 0;
    const code = supplierId.split(":")[1] ?? "SUP";
    books.supplierNo[code] = (books.supplierNo[code] ?? 100) + 1;
    pushTxn(books, {
      type: "purchase",
      day,
      partyId: supplierId,
      total: taxable + tax,
      taxable,
      cgst,
      sgst,
      igst,
      mode: "credit",
      paid: 0,
      due: taxable + tax,
      dueDate: addDays(day, 15),
      lines,
      notes: "",
      expenseCategory: null,
      supplierInvoiceNo: `${code}/${fyOf(day)}/${books.supplierNo[code]}`,
      docNumber: null,
    });
  }
}

function addExpense(books: Books, day: string, category: string, paidTo: string, amount: number, mode: Transaction["paymentMode"]): void {
  pushTxn(books, {
    type: "expense",
    day,
    partyId: null,
    total: amount,
    taxable: amount,
    mode,
    paid: amount,
    due: 0,
    lines: [],
    notes: paidTo,
    expenseCategory: category,
    supplierInvoiceNo: null,
  });
}

function pushTxn(books: Books, input: {
  type: Transaction["type"];
  day: string;
  partyId: string | null;
  total: number;
  taxable: number;
  mode: Transaction["paymentMode"];
  paid: number;
  due: number;
  lines: TxnLine[];
  notes: string;
  expenseCategory: string | null;
  supplierInvoiceNo: string | null;
  cgst?: number;
  sgst?: number;
  igst?: number;
  dueDate?: string | null;
  docNumber?: string | null;
  status?: Transaction["status"];
  seedKey?: string;
}): Transaction {
  const docNumber = input.docNumber === null
    ? null
    : input.type === "sale"
      ? nextSaleNumber(books, input.day)
      : input.docNumber ?? null;
  const txn: Transaction = {
    id: input.seedKey ?? `${input.type}:${input.day}:${books.transactions.length}`,
    type: input.type,
    status: input.status ?? "confirmed",
    occurredOn: input.day,
    periodKey: periodKeyOf(input.day),
    fy: fyOf(input.day),
    partyId: input.partyId,
    docNumber,
    supplierInvoiceNo: input.supplierInvoiceNo,
    totalPaise: input.total,
    taxablePaise: input.taxable,
    cgstPaise: input.cgst ?? 0,
    sgstPaise: input.sgst ?? 0,
    igstPaise: input.igst ?? 0,
    paymentMode: input.mode,
    paidPaise: input.paid,
    duePaise: input.due,
    dueDate: input.dueDate ?? null,
    expenseCategory: input.expenseCategory,
    source: "seed",
    notes: input.notes,
    lines: input.lines,
    seedKey: input.seedKey ?? `${input.type}:${input.day}:${books.transactions.length}`,
    version: 1,
  };
  books.transactions.push(txn);
  return txn;
}

function nextSaleNumber(books: Books, day: string): string {
  books.invoiceNo += 1;
  const fy = fyOf(day);
  const short = `${fy.slice(2, 4)}-${fy.slice(5)}`;
  return `DE/${short}/${String(books.invoiceNo).padStart(4, "0")}`;
}

function line(item: Item, qty: number, rate: number, unitCost: number): TxnLine {
  return {
    id: `line:${item.sku}:${qty}:${rate}`,
    itemId: item.id,
    description: item.name,
    qty,
    ratePaise: rate,
    lineTotalPaise: rate * qty,
    unitCostPaise: Math.round(unitCost),
  };
}

function applyScenarios(books: Books, to: string): void {
  for (const sku of OUT_OF_STOCK) setQty(books, sku, 0);
  for (const sku of LOW) {
    const item = books.items.find((row) => row.sku === sku);
    if (item && item.qtyOnHand > item.reorderLevel) item.qtyOnHand = Math.max(0, item.reorderLevel - 1);
  }
  for (const sku of PROTECTED) {
    const item = books.items.find((row) => row.sku === sku);
    if (item && item.qtyOnHand < 2) item.qtyOnHand = 4;
  }
  for (const txn of books.transactions) {
    if (txn.type === "purchase" || txn.type === "sale") {
      txn.paidPaise = txn.totalPaise;
      txn.duePaise = 0;
      txn.paymentMode = txn.paymentMode === "credit" ? "upi" : txn.paymentMode;
    }
  }
  const yesterday = addDays(to, -1);
  pushTxn(books, {
    type: "sale",
    day: yesterday,
    partyId: "party:walkin",
    total: 33000,
    taxable: 33000,
    mode: "cash",
    paid: 0,
    due: 33000,
    lines: [],
    notes: "Sold 3 Philips 9W bulbs",
    expenseCategory: null,
    supplierInvoiceNo: null,
    status: "draft",
    seedKey: "scenario:voice-draft",
  });
  pushTxn(books, {
    type: "sale",
    day: to,
    partyId: "party:c0",
    total: 450000,
    taxable: 450000,
    mode: "credit",
    paid: 0,
    due: 450000,
    dueDate: addDays(to, 15),
    lines: [],
    notes: "Credit sale",
    expenseCategory: null,
    supplierInvoiceNo: null,
    seedKey: "scenario:due-srinivas",
  });
  pushTxn(books, {
    type: "sale",
    day: to,
    partyId: "party:skyline",
    total: 1200000,
    taxable: 1200000,
    mode: "credit",
    paid: 0,
    due: 1200000,
    dueDate: addDays(to, 15),
    lines: [],
    notes: "Hostel fans and bulbs",
    expenseCategory: null,
    supplierInvoiceNo: null,
    seedKey: "scenario:due-skyline",
  });
  pushTxn(books, {
    type: "sale",
    day: addDays(to, -2),
    partyId: "party:c1",
    total: 220000,
    taxable: 220000,
    mode: "credit",
    paid: 0,
    due: 220000,
    dueDate: addDays(to, 10),
    lines: [],
    notes: "Credit sale",
    expenseCategory: null,
    supplierInvoiceNo: null,
    seedKey: "scenario:due-lakshmi",
  });
  pushTxn(books, {
    type: "purchase",
    day: "2026-11-18",
    partyId: "party:SVD",
    total: 6240000,
    taxable: 5288136,
    cgst: roundRupee(5288136 * 0.09),
    sgst: roundRupee(5288136 * 0.09),
    mode: "credit",
    paid: 0,
    due: 6240000,
    dueDate: "2026-12-02",
    lines: [],
    notes: "Open payable",
    expenseCategory: null,
    supplierInvoiceNo: "SVD/2026-27/0412",
    docNumber: null,
    seedKey: "scenario:due-svd",
  });
  pushTxn(books, {
    type: "purchase",
    day: "2026-11-24",
    partyId: "party:LCE",
    total: 4898000,
    taxable: 4150847,
    cgst: roundRupee(4150847 * 0.09),
    sgst: roundRupee(4150847 * 0.09),
    mode: "credit",
    paid: 0,
    due: 4898000,
    dueDate: "2026-12-08",
    lines: [],
    notes: "Open payable",
    expenseCategory: null,
    supplierInvoiceNo: "LCE/HYD/26-27/2204",
    docNumber: null,
    seedKey: "scenario:due-lce",
  });
}

function reapplyStockTargets(books: Books): void {
  for (const sku of OUT_OF_STOCK) setQty(books, sku, 0);
  for (const sku of LOW) {
    const item = books.items.find((row) => row.sku === sku);
    if (item) item.qtyOnHand = Math.max(1, item.reorderLevel - 1);
  }
  for (const sku of PROTECTED) {
    const item = books.items.find((row) => row.sku === sku);
    if (item && item.qtyOnHand < 2) item.qtyOnHand = 4;
  }
}

function setQty(books: Books, sku: string, qty: number): void {
  const item = books.items.find((row) => row.sku === sku);
  if (item) item.qtyOnHand = qty;
}

function finish(books: Books, to: string): ShopSnapshot {
  const returns = filedReturns(books, to);
  return {
    templateUntil: to,
    business: {
      id: BUSINESS_ID,
      tradeName: "Decibel Electronics",
      legalName: "KIRAN KUMAR REDDY",
      gstin: "36BQKPR6243L1Z7",
      stateCode: "36",
      city: "Secunderabad",
      scheme: "composition",
      category: "trader",
      ownerName: "Kiran",
    },
    parties: books.parties,
    items: books.items,
    transactions: books.transactions,
    documents: [
      { id: "doc:blurry", status: "needs_retake", title: "Blurry supplier bill", note: "Please retake in good light.", occurredOn: "2026-11-20" },
      { id: "doc:duplicate", status: "needs_review", title: "Possible duplicate scan", note: "This bill looks already recorded.", occurredOn: "2026-11-21" },
    ],
    returns: [
      ...returns,
      {
        id: "return:gstr4:2025-26",
        returnType: "GSTR4",
        periodKey: "2025-26",
        fy: "2025-26",
        dueDate: "2026-06-30",
        status: "filed",
        isPractice: false,
        taxablePaise: returns.find((row) => row.periodKey === "2025-26-Q4")?.taxablePaise ?? 0,
        totalPayablePaise: 0,
        arn: "AA3606260001234",
        filedOn: "2026-06-22",
      },
    ],
    supplierReported: [
      { supplierGstin: "36AAQFH3390B1ZD", invoiceNo: "HMW/1093/26-27", invoiceDate: "2026-11-12", totalPaise: 1864400, note: "Missing from your purchases" },
      { supplierGstin: "36AAGCD8812N1Z7", invoiceNo: "DTA-2627-1186", invoiceDate: "2026-11-08", totalPaise: 11204000, note: "Your records say ₹1,12,400" },
    ],
    inbox: [
      { id: "in:1", title: "6 items running low", body: "Reorder before the weekend.", route: "/stock", read: false },
      { id: "in:2", title: "1 bill needs a clearer photo", body: "A supplier bill is too blurry to read.", route: "/gst", read: false },
    ],
  };
}

function filedReturns(books: Books, to: string): ShopSnapshot["returns"] {
  const periods = ["2025-26-Q4", "2026-27-Q1", "2026-27-Q2", "2026-27-Q3"];
  return periods.map((periodKey) => {
    const sales = books.transactions.filter((t) => t.periodKey === periodKey && t.status === "confirmed" && (t.type === "sale" || t.type === "sale_return"));
    const sale = sales.filter((t) => t.type === "sale").reduce((s, t) => s + t.taxablePaise, 0);
    const ret = sales.filter((t) => t.type === "sale_return").reduce((s, t) => s + t.taxablePaise, 0);
    const figures = cmp08ForPeriod({ saleTaxablePaise: sale, saleReturnTaxablePaise: ret }, periodKey);
    const due = cmp08DueDate(periodKey);
    const filed = due < to;
    return {
      id: `return:${periodKey}`,
      returnType: "CMP08" as const,
      periodKey,
      fy: periodKey.slice(0, 7),
      dueDate: due,
      status: filed ? "filed" as const : "in_progress" as const,
      isPractice: false,
      taxablePaise: figures.taxablePaise,
      totalPayablePaise: figures.totalPayablePaise,
      arn: filed ? `AA36${due.slice(5, 7)}${due.slice(2, 4)}0001234` : null,
      filedOn: filed ? addDays(due, -4) : null,
    };
  });
}

function slideDraft(snapshot: ShopSnapshot, today: string): void {
  const draft = snapshot.transactions.find((t) => t.seedKey === "scenario:voice-draft");
  if (!draft) return;
  draft.occurredOn = addDays(today, -1);
  draft.periodKey = periodKeyOf(draft.occurredOn);
  draft.fy = fyOf(draft.occurredOn);
}

export function calibration(snapshot: ShopSnapshot): { month: string; salesRupees: number; bills: number }[] {
  const byMonth = new Map<string, { salesRupees: number; bills: number }>();
  for (const txn of snapshot.transactions) {
    if (txn.type !== "sale" || txn.status !== "confirmed") continue;
    const month = txn.occurredOn.slice(0, 7);
    const row = byMonth.get(month) ?? { salesRupees: 0, bills: 0 };
    row.salesRupees += txn.totalPaise / 100;
    row.bills += 1;
    byMonth.set(month, row);
  }
  return [...byMonth.entries()].map(([month, row]) => ({ month, ...row }));
}
