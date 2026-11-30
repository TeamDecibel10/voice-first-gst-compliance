import { parseUtterance, searchKnowledge } from "../../../../packages/assistant/src/index.ts";
import type { Parsed, PayMode } from "../../../../packages/assistant/src/scripted.ts";
import type { Item, ShopSnapshot, Transaction } from "../../../../packages/demo-seed/src/types.ts";
import { amountToWords, formatINR, periodKeyOf, todayIst, cmp08DueDate, daysBetween } from "../../../../packages/gst-core/src/index.ts";
import { quarterFigures, sumType } from "../demo/actions";

export type PendingAction =
  | { id: string; tier: 1; kind: "sale"; lines: { itemId: string; name: string; qty: number; linePaise: number }[]; mode: PayMode; summary: string }
  | { id: string; tier: 1; kind: "expense"; category: string; rupees: number; summary: string }
  | { id: string; tier: 1; kind: "purchase"; itemId: string; name: string; qty: number; rupees: number; partyId: string | null; invoiceNo: string; summary: string }
  | { id: string; tier: 1; kind: "reminder"; title: string; summary: string }
  | { id: string; tier: 1; kind: "adjust"; itemId: string; name: string; qty: number; summary: string }
  | { id: string; tier: 2; kind: "void"; txnId: string; summary: string };

export interface TurnResult {
  reply: string;
  pending: PendingAction[];
  navigate?: string;
}

let seq = 0;
function nextId(): string {
  seq += 1;
  return `pending:${Date.now()}:${seq}`;
}

export function runTurn(shop: ShopSnapshot, text: string, pending: PendingAction[]): TurnResult {
  const parsed = parseUtterance(text);
  if (parsed.length === 1 && parsed[0]?.intent === "session") {
    if (parsed[0].command === "cancel") return { reply: "Cancelled. Nothing was saved.", pending: [] };
    if (parsed[0].command === "repeat") return { reply: "Ask me again and I will read the same answer.", pending };
    if (parsed[0].command === "help") {
      return {
        reply: 'Try "How much did I sell today?", "Sold 2 boAt earphones for 760 cash", or "Which items are running low?"',
        pending,
      };
    }
  }
  if (parsed.some((row) => row.intent === "correct_amount")) {
    const rupees = parsed.find((row) => row.intent === "correct_amount");
    if (rupees?.intent === "correct_amount") {
      const next = pending.map((row) => (row.kind === "purchase" ? { ...row, rupees: rupees.rupees, summary: row.summary.replace(/₹[\d,]+/, formatINR(rupees.rupees * 100)) } : row));
      return { reply: `Updated. The purchase is now ${formatINR(rupees.rupees * 100)}. Say yes to save it.`, pending: next };
    }
  }
  const created: PendingAction[] = [];
  const replies: string[] = [];
  let navigate: string | undefined;
  for (const row of parsed) {
    const piece = one(shop, row);
    replies.push(piece.reply);
    created.push(...piece.pending);
    if (piece.navigate) navigate = piece.navigate;
  }
  return { reply: replies.join(" "), pending: created.length ? created : pending, navigate };
}

function one(shop: ShopSnapshot, row: Parsed): TurnResult {
  if (row.intent === "sales") return { reply: salesReply(shop, row.period), pending: [] };
  if (row.intent === "profit") return { reply: profitReply(shop), pending: [] };
  if (row.intent === "stock_low") return { reply: lowReply(shop), pending: [] };
  if (row.intent === "stock_item") return { reply: itemReply(shop, row.query), pending: [] };
  if (row.intent === "dues") return { reply: duesReply(shop), pending: [] };
  if (row.intent === "gst") return { reply: gstReply(shop), pending: [] };
  if (row.intent === "knowledge") return { reply: knowledgeReply(row.question), pending: [] };
  if (row.intent === "prepare_return") {
    const period = periodKeyOf(todayIst());
    return { reply: "Opening the practice filing. A tap still has to approve, pay and file.", pending: [], navigate: `/gst/return/${period}` };
  }
  if (row.intent === "void_last_sale") return voidProposal(shop);
  if (row.intent === "reminder") {
    const action: PendingAction = { id: nextId(), tier: 1, kind: "reminder", title: row.title, summary: `Reminder: ${row.title}` };
    return { reply: `${action.summary}. Shall I save it?`, pending: [action] };
  }
  if (row.intent === "adjust") return adjustProposal(shop, row.query, row.qty);
  if (row.intent === "expense") {
    const action: PendingAction = { id: nextId(), tier: 1, kind: "expense", category: row.category, rupees: row.rupees, summary: `${row.category} ${formatINR(row.rupees * 100)} (${amountToWords(row.rupees * 100, "en")})` };
    return { reply: `${action.summary}. Shall I save?`, pending: [action] };
  }
  if (row.intent === "purchase") return purchaseProposal(shop, row);
  if (row.intent === "sale") return saleProposal(shop, row);
  if (row.intent === "unknown" || row.intent === "session" || row.intent === "correct_amount") {
    return { reply: "I can record a sale, a purchase or an expense, or answer stock, profit and GST. You can also type the entry.", pending: [] };
  }
  return { reply: "I did not catch that.", pending: [] };
}

function salesReply(shop: ShopSnapshot, period: "today" | "month"): string {
  const today = todayIst();
  if (period === "today") return `Today's sales are ${formatINR(sumType(shop, "sale", today))}.`;
  const month = today.slice(0, 7);
  const total = shop.transactions
    .filter((txn) => txn.type === "sale" && txn.status === "confirmed" && txn.occurredOn.startsWith(month))
    .reduce((sum, txn) => sum + txn.totalPaise, 0);
  return `This month's sales are ${formatINR(total)}.`;
}

function profitReply(shop: ShopSnapshot): string {
  const month = todayIst().slice(0, 7);
  const rows = shop.transactions.filter((txn) => txn.status === "confirmed" && txn.occurredOn.startsWith(month));
  const sales = rows.filter((txn) => txn.type === "sale").reduce((sum, txn) => sum + txn.totalPaise, 0);
  const expenses = rows.filter((txn) => txn.type === "expense").reduce((sum, txn) => sum + txn.totalPaise, 0);
  const cogs = rows.filter((txn) => txn.type === "sale").flatMap((txn) => txn.lines).reduce((sum, line) => sum + Math.round(line.qty * line.unitCostPaise), 0);
  const profit = sales - cogs - expenses;
  return `Estimated profit this month is ${formatINR(profit)}. That is sales minus the cost of goods minus expenses.`;
}

function lowReply(shop: ShopSnapshot): string {
  const low = shop.items.filter((item) => item.qtyOnHand <= item.reorderLevel).slice(0, 6);
  if (!low.length) return "Nothing is at the reorder level.";
  return `Running low: ${low.map((item) => `${item.name} (${item.qtyOnHand})`).join(", ")}.`;
}

function itemReply(shop: ShopSnapshot, query: string): string {
  const hits = matchItems(shop, query);
  const item = hits[0];
  if (!item) return `I could not find ${query}.`;
  return `${item.name}: ${item.qtyOnHand} ${item.unit} on hand.`;
}

function duesReply(shop: ShopSnapshot): string {
  const open = shop.transactions.filter((txn) => txn.status === "confirmed" && txn.duePaise > 0).slice(0, 5);
  if (!open.length) return "Nobody has an open balance.";
  return open.map((txn) => `${partyName(shop, txn)} ${formatINR(txn.duePaise)}`).join(". ");
}

function gstReply(shop: ShopSnapshot): string {
  const today = todayIst();
  const period = periodKeyOf(today);
  const due = cmp08DueDate(period);
  const figures = quarterFigures(shop, period);
  return `${period} GST so far is ${formatINR(figures.totalPayablePaise)}. It is due ${due}, ${Math.max(0, daysBetween(today, due))} days from today. This is an estimate.`;
}

function knowledgeReply(question: string): string {
  const hits = searchKnowledge(question);
  const top = hits[0];
  if (!top) return "I could not find an approved note on that. General guidance, not legal advice.";
  return `${top.text} Source: ${top.sourceTitle}. General guidance, not legal advice.`;
}

function voidProposal(shop: ShopSnapshot): TurnResult {
  const last = shop.transactions.find((txn) => txn.type === "sale" && txn.status === "confirmed");
  if (!last) return { reply: "There is no sale to delete.", pending: [] };
  const action: PendingAction = {
    id: nextId(),
    tier: 2,
    kind: "void",
    txnId: last.id,
    summary: `Delete sale ${last.docNumber ?? last.id} for ${formatINR(last.totalPaise)}`,
  };
  return { reply: `${action.summary}. Tap Approve. Saying yes only highlights the button.`, pending: [action] };
}

function adjustProposal(shop: ShopSnapshot, query: string, qty: number): TurnResult {
  const item = matchItems(shop, query)[0];
  if (!item) return { reply: `I could not find ${query}.`, pending: [] };
  const action: PendingAction = {
    id: nextId(),
    tier: 1,
    kind: "adjust",
    itemId: item.id,
    name: item.name,
    qty,
    summary: `Mark ${qty} ${item.name} as damaged`,
  };
  return { reply: `${action.summary}. Stock will go down by ${qty}. Shall I save?`, pending: [action] };
}

function purchaseProposal(shop: ShopSnapshot, row: Extract<Parsed, { intent: "purchase" }>): TurnResult {
  if (row.needsSupplier) {
    return { reply: `The purchase of ${formatINR(row.rupees * 100)} needs a supplier name. Type it on the purchase form.`, pending: [], navigate: "/records/new?type=purchase" };
  }
  const item = matchItems(shop, row.query)[0];
  if (!item) return { reply: "I could not match that item. Type the purchase instead.", pending: [], navigate: "/records/new?type=purchase" };
  const party = shop.parties.find((person) => person.name.toLowerCase().includes(row.supplier.toLowerCase().split(" ")[0] ?? ""));
  const action: PendingAction = {
    id: nextId(),
    tier: 1,
    kind: "purchase",
    itemId: item.id,
    name: item.name,
    qty: row.qty,
    rupees: row.rupees,
    partyId: party?.id ?? null,
    invoiceNo: "",
    summary: `Purchase ${row.qty} ${item.name} from ${party?.name ?? row.supplier} for ${formatINR(row.rupees * 100)}`,
  };
  return { reply: `${action.summary}. Add the supplier invoice number, then say yes.`, pending: [action] };
}

function saleProposal(shop: ShopSnapshot, row: Extract<Parsed, { intent: "sale" }>): TurnResult {
  if (row.amountOnly) {
    return {
      reply: `A sale of ${formatINR((row.rupees ?? 0) * 100)} has no items, so stock will not change. Type it if you still want it saved.`,
      pending: [],
      navigate: "/records/new?type=sale",
    };
  }
  const resolved: { item: Item; qty: number }[] = [];
  for (const line of row.lines) {
    const hits = matchItems(shop, line.query);
    if (hits.length > 1) {
      return { reply: `Which charger? ${hits.map((item) => item.name).join(", ")}.`, pending: [] };
    }
    const item = hits[0];
    if (!item) return { reply: `I could not find ${line.query}. You can type the sale.`, pending: [], navigate: "/records/new" };
    resolved.push({ item, qty: line.qty });
  }
  const listTotal = resolved.reduce((sum, line) => sum + line.item.salePricePaise * line.qty, 0);
  const total = row.rupees != null ? row.rupees * 100 : listTotal;
  const lines = splitLines(resolved, total);
  const stockNote = resolved.some((line) => line.item.qtyOnHand < line.qty)
    ? " Stock is not enough, so the count will go below zero."
    : "";
  const summary = lines.map((line) => `${line.qty} ${line.name}`).join(", ");
  const action: PendingAction = { id: nextId(), tier: 1, kind: "sale", lines, mode: row.mode, summary: `Sale: ${summary} for ${formatINR(total)} (${amountToWords(total, "en")}), paid by ${row.mode}` };
  return { reply: `${action.summary}.${stockNote} Shall I save?`, pending: [action] };
}

function splitLines(lines: { item: Item; qty: number }[], totalPaise: number): { itemId: string; name: string; qty: number; linePaise: number }[] {
  const list = lines.reduce((sum, line) => sum + line.item.salePricePaise * line.qty, 0);
  let used = 0;
  return lines.map((line, index) => {
    const share = list === 0 ? Math.round(totalPaise / lines.length) : Math.round((totalPaise * line.item.salePricePaise * line.qty) / list);
    const linePaise = index === lines.length - 1 ? totalPaise - used : share;
    used += linePaise;
    return { itemId: line.item.id, name: line.item.name, qty: line.qty, linePaise };
  });
}

function matchItems(shop: ShopSnapshot, query: string): Item[] {
  const q = query.toLowerCase();
  const ranked = shop.items.map((item) => ({ item, score: scoreItem(item, q) })).filter((row) => row.score > 0).sort((a, b) => b.score - a.score);
  if (!ranked.length) return [];
  if (q.includes("charger") && !/samsung|xiaomi|ambrane|25|33|20/.test(q)) {
    return ranked.filter((row) => row.score >= 4).slice(0, 3).map((row) => row.item);
  }
  const top = ranked[0]?.score ?? 0;
  return ranked.filter((row) => row.score === top).slice(0, 1).map((row) => row.item);
}

function scoreItem(item: Item, query: string): number {
  const name = item.name.toLowerCase();
  const sku = item.sku.toLowerCase();
  if (query.includes("a17") && sku === "mob-sam-a17") return 5;
  if ((query.includes("earphone") || query.includes("bassheads")) && sku === "acc-bot-bh100") return 5;
  if (query.includes("airdopes") && sku === "acc-bot-ad141") return 5;
  if (query.includes("philips") && query.includes("bulb") && sku === "ele-phl-9w") return 5;
  if (query.includes("redmi note 14") && sku === "mob-red-n14") return 5;
  if (query.includes("redmi 15") && sku === "mob-red-15") return 5;
  if ((query.includes("tempered") || query.includes("glass")) && sku === "acc-shx-tg") return 5;
  if (query.includes("back cover") && sku === "acc-shx-bc") return 5;
  if (query.includes("charger") && ["acc-sam-25w", "acc-mi-33w", "acc-amb-20w"].includes(sku)) return 4;
  if (name.includes(query) || sku.includes(query)) return 3;
  return 0;
}

function partyName(shop: ShopSnapshot, txn: Transaction): string {
  return shop.parties.find((party) => party.id === txn.partyId)?.name ?? txn.expenseCategory ?? "Walk-in";
}
