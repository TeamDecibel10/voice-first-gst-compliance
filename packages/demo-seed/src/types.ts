export type PaymentMode = "cash" | "upi" | "card" | "credit";
export type TxnType = "sale" | "sale_return" | "purchase" | "purchase_return" | "expense" | "payment_in" | "payment_out";
export type TxnStatus = "draft" | "confirmed" | "void";

export interface Party {
  id: string;
  kind: "customer" | "supplier" | "both";
  name: string;
  phoneLast4: string;
  gstin: string | null;
  stateCode: string;
  isWalkIn?: boolean;
}

export interface Item {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  unit: string;
  hsn: string;
  salePricePaise: number;
  mrpPaise: number;
  avgCostPaise: number;
  qtyOnHand: number;
  reorderLevel: number;
  supplierId: string;
  purchaseGstRateBp: number;
}

export interface TxnLine {
  id: string;
  itemId: string | null;
  description: string;
  qty: number;
  ratePaise: number;
  lineTotalPaise: number;
  unitCostPaise: number;
}

export interface Transaction {
  id: string;
  type: TxnType;
  status: TxnStatus;
  occurredOn: string;
  periodKey: string;
  fy: string;
  partyId: string | null;
  docNumber: string | null;
  supplierInvoiceNo: string | null;
  totalPaise: number;
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  igstPaise: number;
  paymentMode: PaymentMode;
  paidPaise: number;
  duePaise: number;
  dueDate: string | null;
  expenseCategory: string | null;
  source: "manual" | "seed" | "system" | "voice" | "scan";
  notes: string;
  lines: TxnLine[];
  seedKey: string;
  version: number;
  lateEntryForPeriod?: string | null;
}

export interface DemoDocument {
  id: string;
  status: "needs_review" | "needs_retake" | "confirmed";
  title: string;
  note: string;
  occurredOn: string;
}

export interface GstReturnRow {
  id: string;
  returnType: "CMP08" | "GSTR4";
  periodKey: string;
  fy: string;
  dueDate: string;
  status: "filed" | "in_progress" | "ready_to_file";
  isPractice: boolean;
  taxablePaise: number;
  totalPayablePaise: number;
  arn: string | null;
  filedOn: string | null;
}

export interface InboxItem {
  id: string;
  title: string;
  body: string;
  route: string;
  read: boolean;
}

export interface ShopSnapshot {
  templateUntil: string;
  business: {
    id: string;
    tradeName: string;
    legalName: string;
    gstin: string;
    stateCode: string;
    city: string;
    scheme: "composition" | "regular" | "unregistered";
    category: "trader";
    ownerName: string;
  };
  parties: Party[];
  items: Item[];
  transactions: Transaction[];
  documents: DemoDocument[];
  returns: GstReturnRow[];
  supplierReported: { supplierGstin: string; invoiceNo: string; invoiceDate: string; totalPaise: number; note: string }[];
  inbox: InboxItem[];
}
