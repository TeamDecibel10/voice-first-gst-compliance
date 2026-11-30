import { roundRupee } from "./money.ts";
import { cmp08DueDate, daysBetween } from "./periods.ts";

export interface TurnoverInput {
  saleTaxablePaise: number;
  saleReturnTaxablePaise: number;
  rcmPaise?: number;
}

export interface Cmp08Result {
  taxablePaise: number;
  cgstPaise: number;
  sgstPaise: number;
  rcmPaise: number;
  interestPaise: number;
  lateFeePaise: number;
  totalPayablePaise: number;
  rateBps: number;
}

const TRADER_RATE_BPS = 100;

/** 1% trader composition: 0.5% CGST + 0.5% SGST. Interest is 18% per head per day after the due date. */
export function computeCmp08(input: TurnoverInput, payDate?: string, dueDate?: string): Cmp08Result {
  const taxable = input.saleTaxablePaise - input.saleReturnTaxablePaise;
  const half = TRADER_RATE_BPS / 2 / 10000;
  const cgst = roundRupee(taxable * half);
  const sgst = roundRupee(taxable * half);
  const rcm = input.rcmPaise ?? 0;
  let interest = 0;
  if (payDate && dueDate && payDate > dueDate) {
    const days = daysBetween(dueDate, payDate);
    interest = roundRupee((cgst * 0.18 * days) / 365) + roundRupee((sgst * 0.18 * days) / 365);
  }
  return {
    taxablePaise: taxable,
    cgstPaise: cgst,
    sgstPaise: sgst,
    rcmPaise: rcm,
    interestPaise: interest,
    lateFeePaise: 0,
    totalPayablePaise: cgst + sgst + rcm + interest,
    rateBps: TRADER_RATE_BPS,
  };
}

export function cmp08ForPeriod(input: TurnoverInput, periodKey: string, payDate?: string): Cmp08Result {
  return computeCmp08(input, payDate, cmp08DueDate(periodKey));
}

export type ReturnStatus =
  | "not_started"
  | "preparing"
  | "needs_attention"
  | "ready_for_review"
  | "approved"
  | "payment_pending"
  | "payment_failed"
  | "payment_unconfirmed"
  | "paid"
  | "filing_otp_pending"
  | "submitting"
  | "filing_failed"
  | "status_unknown"
  | "verifying"
  | "filed"
  | "cancelled"
  | "guided_payment"
  | "guided_filing"
  | "filed_user_reported";

const LEGAL: Record<ReturnStatus, ReturnStatus[]> = {
  not_started: ["preparing"],
  preparing: ["needs_attention", "ready_for_review"],
  needs_attention: ["preparing"],
  ready_for_review: ["approved", "preparing"],
  approved: ["payment_pending", "paid", "guided_payment", "preparing", "cancelled"],
  payment_pending: ["paid", "payment_failed", "payment_unconfirmed"],
  payment_failed: ["approved"],
  payment_unconfirmed: ["paid", "payment_failed"],
  paid: ["filing_otp_pending"],
  filing_otp_pending: ["submitting"],
  submitting: ["verifying", "filing_failed", "status_unknown"],
  filing_failed: ["paid"],
  status_unknown: ["verifying", "filing_failed", "filed"],
  verifying: ["filed", "status_unknown"],
  filed: [],
  cancelled: [],
  guided_payment: ["guided_filing"],
  guided_filing: ["filed_user_reported"],
  filed_user_reported: [],
};

export function canTransition(from: ReturnStatus, to: ReturnStatus): boolean {
  return LEGAL[from].includes(to);
}

export function assertTransition(from: ReturnStatus, to: ReturnStatus): void {
  if (!canTransition(from, to)) {
    throw new Error(`Cannot move a return from ${from} to ${to}`);
  }
}
