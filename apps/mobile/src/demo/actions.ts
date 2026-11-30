import { applyPurchase, applySale, periodKeyOf, fyOf, cmp08ForPeriod, todayIst, addDays } from "../../../../packages/gst-core/src/index.ts";
import type { ShopSnapshot, Transaction } from "../../../../packages/demo-seed/src/types.ts";

export function sumType(shop: ShopSnapshot, type: Transaction["type"], on?: string): number {
  return shop.transactions
    .filter((txn) => txn.type === type && txn.status === "confirmed" && (!on || txn.occurredOn === on))
    .reduce((sum, txn) => sum + txn.totalPaise, 0);
}

export function periodLocked(shop: ShopSnapshot, isoDate: string): boolean {
  const key = periodKeyOf(isoDate);
  return shop.returns.some((row) => row.periodKey === key && row.status === "filed" && !row.isPractice);
}

export function addManualTransaction(
  shop: ShopSnapshot,
  input: {
    type: "sale" | "purchase" | "expense";
    itemId?: string;
    qty?: number;
    partyId?: string | null;
    amountRupees: number;
    mode: Transaction["paymentMode"];
    occurredOn?: string;
    expenseCategory?: string;
    note?: string;
    lateEntry?: boolean;
    source?: Transaction["source"];
    supplierInvoiceNo?: string;
  },
): { shop: ShopSnapshot; error?: string } {
  const day = input.occurredOn ?? todayIst();
  if (periodLocked(shop, day) && !input.lateEntry) {
    return { shop, error: "filed_period" };
  }
  const paise = Math.round(input.amountRupees * 100);
  if (paise <= 0) return { shop, error: "amount" };
  const items = shop.items.map((item) => ({ ...item }));
  const lines = [];
  if (input.itemId && input.type !== "expense") {
    const item = items.find((row) => row.id === input.itemId);
    if (!item) return { shop, error: "item" };
    const qty = input.qty ?? 1;
    if (qty <= 0) return { shop, error: "qty" };
    if (input.type === "sale") {
      const sold = applySale(item.qtyOnHand, item.avgCostPaise, qty);
      item.qtyOnHand = sold.qty;
      lines.push({
        id: `line:${Date.now()}`,
        itemId: item.id,
        description: item.name,
        qty,
        ratePaise: item.salePricePaise,
        lineTotalPaise: paise,
        unitCostPaise: item.avgCostPaise,
      });
    } else {
      item.qtyOnHand += qty;
    }
  }
  const credit = input.mode === "credit";
  const txn: Transaction = {
    id: `manual:${Date.now()}`,
    type: input.type,
    status: "confirmed",
    occurredOn: day,
    periodKey: periodKeyOf(day),
    fy: fyOf(day),
    partyId: input.partyId ?? null,
    docNumber: input.type === "sale" ? `DE/MAN/${String(shop.transactions.length + 1).padStart(4, "0")}` : null,
    supplierInvoiceNo: input.type === "purchase" ? input.supplierInvoiceNo ?? input.note ?? "MANUAL" : null,
    totalPaise: paise,
    taxablePaise: paise,
    cgstPaise: 0,
    sgstPaise: 0,
    igstPaise: 0,
    paymentMode: input.mode,
    paidPaise: credit ? 0 : paise,
    duePaise: credit ? paise : 0,
    dueDate: credit ? addDays(day, 15) : null,
    expenseCategory: input.expenseCategory ?? null,
    source: input.source ?? "manual",
    notes: input.note ?? "",
    lines,
    seedKey: `manual:${Date.now()}`,
    version: 1,
    lateEntryForPeriod: input.lateEntry ? periodKeyOf(day) : null,
  };
  return { shop: { ...shop, items, transactions: [txn, ...shop.transactions] } };
}

export function voidTransaction(shop: ShopSnapshot, id: string): { shop: ShopSnapshot; error?: string } {
  const txn = shop.transactions.find((row) => row.id === id);
  if (!txn || txn.status !== "confirmed") return { shop, error: "missing" };
  if (periodLocked(shop, txn.occurredOn)) return { shop, error: "filed_period" };
  const items = shop.items.map((item) => ({ ...item }));
  if (txn.type === "sale") {
    for (const line of txn.lines) {
      const item = items.find((row) => row.id === line.itemId);
      if (item) item.qtyOnHand += line.qty;
    }
  }
  const transactions = shop.transactions.map((row) => (row.id === id ? { ...row, status: "void" as const, version: row.version + 1 } : row));
  return { shop: { ...shop, items, transactions } };
}

export function confirmDraft(shop: ShopSnapshot, id: string): ShopSnapshot {
  return {
    ...shop,
    transactions: shop.transactions.map((row) => (row.id === id && row.status === "draft" ? { ...row, status: "confirmed" } : row)),
  };
}

export function discardDocument(shop: ShopSnapshot, id: string): ShopSnapshot {
  return { ...shop, documents: shop.documents.filter((doc) => doc.id !== id) };
}

export function quarterFigures(shop: ShopSnapshot, periodKey: string) {
  const rows = shop.transactions.filter((txn) => txn.periodKey === periodKey && txn.status === "confirmed");
  const sales = rows.filter((txn) => txn.type === "sale").reduce((sum, txn) => sum + txn.taxablePaise, 0);
  const returns = rows.filter((txn) => txn.type === "sale_return").reduce((sum, txn) => sum + txn.taxablePaise, 0);
  return cmp08ForPeriod({ saleTaxablePaise: sales, saleReturnTaxablePaise: returns }, periodKey);
}

export function addStockedSale(
  shop: ShopSnapshot,
  input: {
    id: string;
    lines: { itemId: string; qty: number; linePaise: number }[];
    mode: Transaction["paymentMode"];
    source: Transaction["source"];
    note?: string;
  },
): { shop: ShopSnapshot; error?: string } {
  if (shop.transactions.some((txn) => txn.seedKey === input.id)) return { shop };
  const day = todayIst();
  if (periodLocked(shop, day)) return { shop, error: "filed_period" };
  const items = shop.items.map((item) => ({ ...item }));
  const lines = [];
  for (const line of input.lines) {
    const item = items.find((row) => row.id === line.itemId);
    if (!item) return { shop, error: "item" };
    const sold = applySale(item.qtyOnHand, item.avgCostPaise, line.qty);
    item.qtyOnHand = sold.qty;
    lines.push({
      id: `${input.id}:${item.id}`,
      itemId: item.id,
      description: item.name,
      qty: line.qty,
      ratePaise: Math.round(line.linePaise / line.qty),
      lineTotalPaise: line.linePaise,
      unitCostPaise: item.avgCostPaise,
    });
  }
  const paise = lines.reduce((sum, line) => sum + line.lineTotalPaise, 0);
  const txn: Transaction = {
    id: input.id,
    type: "sale",
    status: "confirmed",
    occurredOn: day,
    periodKey: periodKeyOf(day),
    fy: fyOf(day),
    partyId: null,
    docNumber: `DE/MAN/${String(shop.transactions.length + 1).padStart(4, "0")}`,
    supplierInvoiceNo: null,
    totalPaise: paise,
    taxablePaise: paise,
    cgstPaise: 0,
    sgstPaise: 0,
    igstPaise: 0,
    paymentMode: input.mode,
    paidPaise: paise,
    duePaise: 0,
    dueDate: null,
    expenseCategory: null,
    source: input.source,
    notes: input.note ?? "",
    lines,
    seedKey: input.id,
    version: 1,
  };
  return { shop: { ...shop, items, transactions: [txn, ...shop.transactions] } };
}

export function addStockedPurchase(
  shop: ShopSnapshot,
  input: {
    id: string;
    itemId: string;
    qty: number;
    totalPaise: number;
    partyId: string | null;
    invoiceNo: string;
    source: Transaction["source"];
    kind?: "purchase" | "purchase_return";
  },
): { shop: ShopSnapshot; error?: string } {
  if (shop.transactions.some((txn) => txn.seedKey === input.id)) return { shop };
  if (input.invoiceNo && shop.transactions.some((txn) => txn.type === "purchase" && txn.supplierInvoiceNo === input.invoiceNo && txn.status !== "void")) {
    return { shop, error: "duplicate" };
  }
  const items = shop.items.map((item) => ({ ...item }));
  const item = items.find((row) => row.id === input.itemId);
  if (!item) return { shop, error: "item" };
  const unit = Math.round(input.totalPaise / input.qty);
  if (input.kind === "purchase_return") {
    item.qtyOnHand -= input.qty;
  } else {
    const bought = applyPurchase(item.qtyOnHand, item.avgCostPaise, input.qty, unit);
    item.qtyOnHand = bought.qty;
    item.avgCostPaise = bought.avgCostPaise;
  }
  const day = todayIst();
  const txn: Transaction = {
    id: input.id,
    type: input.kind ?? "purchase",
    status: "confirmed",
    occurredOn: day,
    periodKey: periodKeyOf(day),
    fy: fyOf(day),
    partyId: input.partyId,
    docNumber: null,
    supplierInvoiceNo: input.invoiceNo,
    totalPaise: input.totalPaise,
    taxablePaise: input.totalPaise,
    cgstPaise: 0,
    sgstPaise: 0,
    igstPaise: 0,
    paymentMode: "credit",
    paidPaise: 0,
    duePaise: input.totalPaise,
    dueDate: addDays(day, 7),
    expenseCategory: null,
    source: input.source,
    notes: "",
    lines: [{
      id: `${input.id}:line`,
      itemId: item.id,
      description: item.name,
      qty: input.qty,
      ratePaise: unit,
      lineTotalPaise: input.totalPaise,
      unitCostPaise: unit,
    }],
    seedKey: input.id,
    version: 1,
  };
  return { shop: { ...shop, items, transactions: [txn, ...shop.transactions] } };
}

export function adjustStock(shop: ShopSnapshot, itemId: string, delta: number): { shop: ShopSnapshot; error?: string } {
  const items = shop.items.map((item) => ({ ...item }));
  const item = items.find((row) => row.id === itemId);
  if (!item) return { shop, error: "item" };
  item.qtyOnHand += delta;
  return { shop: { ...shop, items } };
}

export function addReminder(shop: ShopSnapshot, title: string): ShopSnapshot {
  const id = `rem:${title}`;
  if (shop.inbox.some((row) => row.id === id)) return shop;
  return {
    ...shop,
    inbox: [{ id, title, body: "Custom reminder", route: "/inbox", read: false }, ...shop.inbox],
  };
}

export function attachDocument(shop: ShopSnapshot, title: string, note: string): ShopSnapshot {
  return {
    ...shop,
    documents: [{ id: `doc:${Date.now()}`, status: "confirmed", title, note, occurredOn: todayIst() }, ...shop.documents],
  };
}

export function recordPracticeFiling(shop: ShopSnapshot, periodKey: string, totalPaise: number): ShopSnapshot {
  const practice: ShopSnapshot["returns"][number] = {
    id: `practice:${Date.now()}`,
    returnType: "CMP08",
    periodKey,
    fy: periodKey.slice(0, 7),
    dueDate: shop.returns.find((row) => row.periodKey === periodKey)?.dueDate ?? "",
    status: "filed",
    isPractice: true,
    taxablePaise: 0,
    totalPayablePaise: totalPaise,
    arn: "AA3611260009876",
    filedOn: todayIst(),
  };
  return { ...shop, returns: [practice, ...shop.returns] };
}
